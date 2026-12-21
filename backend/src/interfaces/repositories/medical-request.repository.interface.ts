import IMedicalRequest from '../models/medical-request.interface';
import { MedicalRequestStatus } from '../../constants/enums';
import IBaseRepository, { PaginatedResult } from './base.repository.interface';
import { AiVerificationReport } from '../ai.interface';
import { CampaignSort, UrgencyLevel } from '../../constants/campaign';
// What the service passes in to create a request: ids are plain strings,
// the repository turns them into database ids (services never touch Mongoose).
export type NewMedicalRequest = Omit<
  Partial<IMedicalRequest>,
  'patientId' | 'hospitalId'
> & { patientId: string; hospitalId: string };

export interface MedicalRequestQuery {
  page: number;
  limit: number;
  status?: MedicalRequestStatus;
  search?: string;
  hospitalId?: string; // a hospital always passes its own id; the admin passes none (= all hospitals)
}

export interface CampaignQuery {
  page: number;
  limit: number;
  search?: string;
  treatmentType?: string;
  hospitalId?: string;
  urgency?: UrgencyLevel;
  sort?: CampaignSort;
}

export type MedicalRequestStats = Record<MedicalRequestStatus, number> & { total: number };

// A hospital's or admin's decision, written in one database step
export interface ReviewUpdate {
  status: MedicalRequestStatus.APPROVED | MedicalRequestStatus.REJECTED;
  decision: 'approved' | 'rejected';
  note: string;
  reviewedBy: string;
  rejectionReason?: string;
}

export interface CampaignChanges {
  campaignTitle?: string;
  campaignStory?: string;
  fundraisingGoal?: number;
  deadline?: Date | null;
}


// Medical request queries. findById, findAll, updateById, deleteById and count come from IBaseRepository.
export default interface IMedicalRequestRepository extends IBaseRepository<IMedicalRequest> {

  createRequest(data: NewMedicalRequest): Promise<IMedicalRequest>;
  findByPatient(patientId: string): Promise<IMedicalRequest[]>;
  findByIdForPatient(id: string, patientId: string): Promise<IMedicalRequest | null>;
  findByIdForHospital(id: string, hospitalId: string): Promise<IMedicalRequest | null>;
  findPage(query: MedicalRequestQuery): Promise<PaginatedResult<IMedicalRequest>>;
  countByStatus(hospitalId?: string): Promise<MedicalRequestStats>;
  // Only changes the request if it is still pending (null = it was not, or it is not this hospital's)
  recordHospitalReview(id: string, hospitalId: string, update: ReviewUpdate): Promise<IMedicalRequest | null>;
  // Only changes the request if its status is different (null = not found, or already that status)
  recordAdminReview(id: string, update: ReviewUpdate): Promise<IMedicalRequest | null>;

  // Approved requests, shown to every logged-in user
  findApprovedPage(query: CampaignQuery): Promise<PaginatedResult<IMedicalRequest>>;
  findApprovedById(id: string): Promise<IMedicalRequest | null>;
    saveAiVerification(id: string, report: AiVerificationReport): Promise<void>;
      updateCampaign(id: string, patientId: string, changes: CampaignChanges): Promise<IMedicalRequest | null>;
        findEmergencyPage(query: { page: number; limit: number }): Promise<PaginatedResult<IMedicalRequest>>;

}