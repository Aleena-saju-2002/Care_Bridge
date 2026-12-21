import { injectable } from 'tsyringe';
import { Types } from 'mongoose';
import {  UpdateQuery } from 'mongoose';

import MedicalRequestModel from '../models/medical-request.model';
import { AiVerificationReport } from '../interfaces/ai.interface';
import IMedicalRequest from '../interfaces/models/medical-request.interface';
import { CampaignSort } from '../constants/campaign';
import IMedicalRequestRepository, {
   CampaignChanges,
  CampaignQuery,
  MedicalRequestQuery,
  MedicalRequestStats,
  NewMedicalRequest,
  ReviewUpdate,
} from '../interfaces/repositories/medical-request.repository.interface';
import { PaginatedResult } from '../interfaces/repositories/base.repository.interface';
import { MedicalRequestStatus } from '../constants/enums';
import BaseRepository from './base.repository';

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Sort order for each "sort" choice of the campaign list
const CAMPAIGN_SORT_ORDER: Record<CampaignSort, Record<string, 1 | -1>> = {
  newest: { reviewedAt: -1 },
  ending: { deadline: 1 },
  goal_high: { fundraisingGoal: -1 },
  goal_low: { fundraisingGoal: 1 },
};

// Midnight today (UTC): deadlines and operation dates are stored as midnight UTC
const startOfToday = (): Date => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
};

// Turns a decision into the fields to save. `who` = which review field is written.
const reviewFields = (update: ReviewUpdate, who: 'hospitalReview' | 'adminReview' = 'hospitalReview') => {
  const now = new Date();
  return {
    status: update.status,
    [who]: {
      decision: update.decision,
      note: update.note,
      reviewedBy: new Types.ObjectId(update.reviewedBy),
      reviewedAt: now,
    },
    rejectionReason: update.rejectionReason ?? '',
    reviewedAt: now,
  };
};

// findById, findAll, create, updateById, deleteById, count and paginate: inherited from BaseRepository
@injectable()
export default class MedicalRequestRepository extends BaseRepository<IMedicalRequest> implements IMedicalRequestRepository {
  constructor() {
    super(MedicalRequestModel);
  }

  // The service passes plain string ids; they become database ids here (services never touch Mongoose)
  createRequest(data: NewMedicalRequest): Promise<IMedicalRequest> {
    return this.create({
      ...data,
      patientId: new Types.ObjectId(data.patientId),
      hospitalId: new Types.ObjectId(data.hospitalId),
    });
  }

  // Newest first. A patient has only a few requests, so no paging is needed.
  findByPatient(patientId: string): Promise<IMedicalRequest[]> {
    if (!this.isValidId(patientId)) return Promise.resolve([]);
    return this.findMany({ patientId: new Types.ObjectId(patientId) });
  }

  // patientId in the filter: a user can only ever open their OWN request
  findByIdForPatient(id: string, patientId: string): Promise<IMedicalRequest | null> {
    if (!this.isValidId(id) || !this.isValidId(patientId)) return Promise.resolve(null);
    return this.findOne({ _id: id, patientId: new Types.ObjectId(patientId) });
  }

  // hospitalId in the filter: a hospital can only open requests sent to IT
  findByIdForHospital(id: string, hospitalId: string): Promise<IMedicalRequest | null> {
    if (!this.isValidId(id) || !this.isValidId(hospitalId)) return Promise.resolve(null);
    return this.findOne({ _id: id, hospitalId: new Types.ObjectId(hospitalId) });
  }

  findPage({ page, limit, status, search, hospitalId }: MedicalRequestQuery): Promise<PaginatedResult<IMedicalRequest>> {
    const filter: Record<string, unknown> = {};
    if (hospitalId) filter.hospitalId = new Types.ObjectId(hospitalId); // no id = admin, all hospitals
    if (status) filter.status = status;
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ patientName: pattern }, { medicalCondition: pattern }, { campaignTitle: pattern }, { hospitalName: pattern }];
    }
    return this.paginate(filter, { page, limit });
  }

  async countByStatus(hospitalId?: string): Promise<MedicalRequestStats> {
    const match = hospitalId ? { hospitalId: new Types.ObjectId(hospitalId) } : {};
    const rows = await this._model.aggregate<{ _id: MedicalRequestStatus; count: number }>([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const stats: MedicalRequestStats = { total: 0, pending: 0, approved: 0, rejected: 0 };
    for (const row of rows) {
      if (row._id in stats) stats[row._id] = row.count;
      stats.total += row.count;
    }
    return stats;
  }

  // The status check is part of the update, so two people clicking at once cannot both win
  recordHospitalReview(id: string, hospitalId: string, update: ReviewUpdate): Promise<IMedicalRequest | null> {
    if (!this.isValidId(id) || !this.isValidId(hospitalId)) return Promise.resolve(null);
    return this._model
      .findOneAndUpdate(
        { _id: id, hospitalId: new Types.ObjectId(hospitalId), status: MedicalRequestStatus.PENDING },
        { $set: reviewFields(update) },
        { returnDocument: 'after' },
      )
      .lean<IMedicalRequest>()
      .exec();
  }

  // "status not already X" is part of the update, so the same decision is never saved twice
  recordAdminReview(id: string, update: ReviewUpdate): Promise<IMedicalRequest | null> {
    if (!this.isValidId(id)) return Promise.resolve(null);
    return this._model
      .findOneAndUpdate(
        { _id: id, status: { $ne: update.status } },
        { $set: reviewFields(update, 'adminReview') },
        { returnDocument: 'after' },
      )
      .lean<IMedicalRequest>()
      .exec();
  }

  // ---------- Approved requests (shown to every logged-in user) ----------

    findApprovedPage({
    page, limit, search, treatmentType, hospitalId, urgency, sort = 'newest',
  }: CampaignQuery): Promise<PaginatedResult<IMedicalRequest>> {
    const filter: Record<string, unknown> = { status: MedicalRequestStatus.APPROVED };
    if (treatmentType) filter.treatmentType = treatmentType;
    if (hospitalId && this.isValidId(hospitalId)) filter.hospitalId = new Types.ObjectId(hospitalId);
    if (urgency) filter.urgency = urgency;
    if (sort === 'ending') filter.deadline = { $gte: startOfToday() }; // only campaigns that still have a deadline ahead
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ campaignTitle: pattern }, { medicalCondition: pattern }, { hospitalName: pattern }];
    }
    return this.paginate(filter, { page, limit, sort: CAMPAIGN_SORT_ORDER[sort] });
  }

  // Emergency list: urgent + critical, deadline and operation date not over. Critical first, then soonest operation.
    // Emergency list: urgent + critical, deadline and operation date not over. Critical first, then soonest operation.
  async findEmergencyPage({ page, limit }: { page: number; limit: number }): Promise<PaginatedResult<IMedicalRequest>> {
    const today = startOfToday();
    // Typed as a plain object so the $in / $or operators are accepted
    const match: Record<string, unknown> = {
      status: MedicalRequestStatus.APPROVED,
      urgency: { $in: ['urgent', 'critical'] },
      // { field: null } matches "no value" too, so a campaign without deadline / operation date stays in the list
      $and: [
        { $or: [{ deadline: null }, { deadline: { $gte: today } }] },
        { $or: [{ treatmentDate: null }, { treatmentDate: { $gte: today } }] },
      ],
    };

    const [data, total] = await Promise.all([
      this._model.aggregate<IMedicalRequest>([
        { $match: match },
        {
          $addFields: {
            urgencyRank: { $cond: [{ $eq: ['$urgency', 'critical'] }, 0, 1] },
            operationOn: { $ifNull: ['$treatmentDate', new Date('9999-12-31')] }, // no date = last
          },
        },
        { $sort: { urgencyRank: 1, operationOn: 1, _id: 1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
      ]),
      this._model.countDocuments(match as Record<string, never>).exec(),
    ]);

    return { data, pagination: { total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1) } };
  }

   findApprovedById(id: string): Promise<IMedicalRequest | null> {
    if (!this.isValidId(id)) return Promise.resolve(null);
    return this.findOne({ _id: id, status: MedicalRequestStatus.APPROVED });
  }

  // ---------- AI document check ----------

  async saveAiVerification(id: string, report: AiVerificationReport): Promise<void> {
    if (!this.isValidId(id)) return;
    await this._model.updateOne({ _id: id }, { $set: { aiVerification: report } }).exec();
  }

   updateCampaign(id: string, patientId: string, changes: CampaignChanges): Promise<IMedicalRequest | null> {
    if (!this.isValidId(id) || !this.isValidId(patientId)) return Promise.resolve(null);
    const { deadline, ...fields } = changes;
    const set: Record<string, unknown> = { ...fields };
    if (deadline) set.deadline = deadline;

    const update: Record<string, unknown> = {};
    if (Object.keys(set).length > 0) update.$set = set;
    if (deadline === null) update.$unset = { deadline: 1 };

    return this._model
      .findOneAndUpdate(
        { _id: id, patientId: new Types.ObjectId(patientId), status: { $ne: MedicalRequestStatus.REJECTED } },
        update as UpdateQuery<IMedicalRequest>,
        { returnDocument: 'after', runValidators: true },
      )
      .lean<IMedicalRequest>()
      .exec();
  }

}
