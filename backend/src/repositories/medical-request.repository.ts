import { injectable } from 'tsyringe';
import { Types } from 'mongoose';
import MedicalRequestModel from '../models/medical-request.model';
import IMedicalRequest from '../interfaces/models/medical-request.interface';
import IMedicalRequestRepository, {
  CampaignQuery,
  MedicalRequestQuery,
  MedicalRequestStats,
  NewMedicalRequest,
  ReviewUpdate,
} from '../interfaces/repositories/medical-request.repository.interface';
import { PaginatedResult } from '../interfaces/repositories/hospital.repository.interface';
import { MedicalRequestStatus } from '../constants/enums';

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isId = (id: string) => Types.ObjectId.isValid(id);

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

@injectable()
export default class MedicalRequestRepository implements IMedicalRequestRepository {
  async create(data: NewMedicalRequest): Promise<IMedicalRequest> {
    const request = await MedicalRequestModel.create({
      ...data,
      patientId: new Types.ObjectId(data.patientId),
      hospitalId: new Types.ObjectId(data.hospitalId),
    });
    return request.toObject() as IMedicalRequest;
  }

  // Newest first. A patient has only a few requests, so no paging is needed.
  findByPatient(patientId: string): Promise<IMedicalRequest[]> {
    return MedicalRequestModel.find({ patientId }).sort({ createdAt: -1 }).lean<IMedicalRequest[]>();
  }

  // patientId in the filter: a user can only ever open their OWN request
  async findByIdForPatient(id: string, patientId: string): Promise<IMedicalRequest | null> {
    if (!isId(id)) return null;
    return MedicalRequestModel.findOne({ _id: id, patientId }).lean<IMedicalRequest>();
  }

  // hospitalId in the filter: a hospital can only open requests sent to IT
  async findByIdForHospital(id: string, hospitalId: string): Promise<IMedicalRequest | null> {
    if (!isId(id) || !isId(hospitalId)) return null;
    return MedicalRequestModel.findOne({ _id: id, hospitalId }).lean<IMedicalRequest>();
  }

  async findPage({ page, limit, status, search, hospitalId }: MedicalRequestQuery): Promise<PaginatedResult<IMedicalRequest>> {
    const filter: Record<string, unknown> = {};
    if (hospitalId) filter.hospitalId = new Types.ObjectId(hospitalId); // no id = admin, all hospitals
    if (status) filter.status = status;
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ patientName: pattern }, { medicalCondition: pattern }, { campaignTitle: pattern }, { hospitalName: pattern }];
    }

    const [data, total] = await Promise.all([
      MedicalRequestModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<IMedicalRequest[]>(),
      MedicalRequestModel.countDocuments(filter),
    ]);
    return { data, pagination: { total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1) } };
  }

  async countByStatus(hospitalId?: string): Promise<MedicalRequestStats> {
    const match = hospitalId ? { hospitalId: new Types.ObjectId(hospitalId) } : {};
    const rows = await MedicalRequestModel.aggregate<{ _id: MedicalRequestStatus; count: number }>([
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
  async recordHospitalReview(id: string, hospitalId: string, update: ReviewUpdate): Promise<IMedicalRequest | null> {
    if (!isId(id) || !isId(hospitalId)) return null;
    return MedicalRequestModel.findOneAndUpdate(
      { _id: id, hospitalId, status: MedicalRequestStatus.PENDING },
      { $set: reviewFields(update) },
      { returnDocument: 'after' },
    ).lean<IMedicalRequest>();
  }

  // ---------- Admin ----------

  async findById(id: string): Promise<IMedicalRequest | null> {
    if (!isId(id)) return null;
    return MedicalRequestModel.findById(id).lean<IMedicalRequest>();
  }

  // "status not already X" is part of the update, so the same decision is never saved twice
  async recordAdminReview(id: string, update: ReviewUpdate): Promise<IMedicalRequest | null> {
    if (!isId(id)) return null;
    return MedicalRequestModel.findOneAndUpdate(
      { _id: id, status: { $ne: update.status } },
      { $set: reviewFields(update, 'adminReview') },
      { returnDocument: 'after' },
    ).lean<IMedicalRequest>();
  }

  // ---------- Approved requests (public to logged-in users) ----------

  async findApprovedPage({ page, limit, search }: CampaignQuery): Promise<PaginatedResult<IMedicalRequest>> {
    const filter: Record<string, unknown> = { status: MedicalRequestStatus.APPROVED };
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ campaignTitle: pattern }, { medicalCondition: pattern }, { hospitalName: pattern }];
    }
    const [data, total] = await Promise.all([
      MedicalRequestModel.find(filter)
        .sort({ reviewedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<IMedicalRequest[]>(),
      MedicalRequestModel.countDocuments(filter),
    ]);
    return { data, pagination: { total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1) } };
  }

  async findApprovedById(id: string): Promise<IMedicalRequest | null> {
    if (!isId(id)) return null;
    return MedicalRequestModel.findOne({ _id: id, status: MedicalRequestStatus.APPROVED }).lean<IMedicalRequest>();
  }
}