import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { IMedicalRequestService } from '../interfaces/services.interface';
import IMedicalRequestRepository from '../interfaces/repositories/medical-request.repository.interface';
import IHospitalRepository from '../interfaces/repositories/hospital.repository.interface';
import { HospitalStatus, HttpStatus, MedicalRequestStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import MedicalRequestMapper from '../mappers/medical-request.mapper';
import { validateMedicalRequest } from '../validators/medical-request.validator';
import { IMedicalDocumentVerifier } from '../interfaces/ai.interface';
import { validateCampaignEdit } from '../validators/campaign.validator';

// The 7 file fields the form can upload
const DOCUMENT_FIELDS = [
  'medicalReport', 'hospitalEstimate', 'idProof', 'patientPhoto',
  'doctorLetter', 'incomeCertificate', 'insuranceDocument',
] as const;

@injectable()
export default class MedicalRequestService implements IMedicalRequestService {
  constructor(
    @inject(TOKENS.MedicalRequestRepository) private readonly _requests: IMedicalRequestRepository,
    @inject(TOKENS.HospitalRepository) private readonly _hospitals: IHospitalRepository,
    @inject(TOKENS.MedicalDocumentVerifier) private readonly _aiVerifier: IMedicalDocumentVerifier,
  ) {}





  // `files` is a plain map { fieldName: storedFileName } built by the controller (no Multer here)
  async create(patientId: string, body: Record<string, string>, files: Record<string, string>) {
    const data = validateMedicalRequest(body, files);

    // Only a hospital that is approved, email-verified and not blocked can be chosen
    const hospital = await this._hospitals.findById(data.hospitalId);
    if (
      !hospital ||
      hospital.verificationStatus !== HospitalStatus.APPROVED ||
      !hospital.isEmailVerified ||
      hospital.isBlocked
    ) {
      throw new AppError(MESSAGES.MEDICAL_REQUEST.HOSPITAL_NOT_AVAILABLE, HttpStatus.BAD_REQUEST);
    }

    const documents: Record<string, string> = {};
    for (const field of DOCUMENT_FIELDS) if (files[field]) documents[field] = files[field];

          const request = await this._requests.createRequest({
      ...data,
      ...documents,
      patientId,
      hospitalId: data.hospitalId,
      hospitalName: hospital.hospitalName,
      declarationAccepted: true,
          status: MedicalRequestStatus.PENDING,
    });
    // AI document check (RAG) runs in the background: the patient does not wait for it
    this._aiVerifier.runInBackground(String(request._id));
    return MedicalRequestMapper.toSummary(request);




  }

  async listMine(patientId: string) {
    const requests = await this._requests.findByPatient(patientId);
    return requests.map((request) => MedicalRequestMapper.toSummary(request));
  }

  async getMine(patientId: string, requestId: string) {
    const request = await this._requests.findByIdForPatient(requestId, patientId);
    if (!request) throw new AppError(MESSAGES.MEDICAL_REQUEST.NOT_FOUND, HttpStatus.NOT_FOUND);
    return MedicalRequestMapper.toDetail(request);
  }


  async editCampaign(patientId: string, requestId: string, body: Record<string, unknown>) {
    const request = await this._requests.findByIdForPatient(requestId, patientId);
    if (!request) throw new AppError(MESSAGES.MEDICAL_REQUEST.NOT_FOUND, HttpStatus.NOT_FOUND);
    if (request.status === MedicalRequestStatus.REJECTED) {
      throw new AppError(MESSAGES.CAMPAIGN.EDIT_REJECTED, HttpStatus.CONFLICT);
    }
    const changes = validateCampaignEdit(body, request);
    const updated = await this._requests.updateCampaign(requestId, patientId, changes);
    if (!updated) throw new AppError(MESSAGES.MEDICAL_REQUEST.NOT_FOUND, HttpStatus.NOT_FOUND);
    return MedicalRequestMapper.toDetail(updated);
  }


}