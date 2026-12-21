import IMedicalRequest, { IReviewDecision } from '../interfaces/models/medical-request.interface';
import { MEDICAL_DOCUMENT_FIELDS } from '../constants/medical';
import { AiVerificationReport } from '../interfaces/ai.interface';

const ageToday = (birth: Date): number => {
  const b = new Date(birth);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) age -= 1;
  return Math.max(age, 0);
};

// Which documents exist (true/false). The stored file names are never sent to the browser.
const documentFlags = (r: IMedicalRequest) =>
  Object.fromEntries(MEDICAL_DOCUMENT_FIELDS.map((field) => [field, Boolean(r[field])])) as Record<
    (typeof MEDICAL_DOCUMENT_FIELDS)[number],
    boolean
  >;

// A review without the reviewer's database id
const review = (decision?: IReviewDecision) =>
  decision ? { decision: decision.decision, note: decision.note, reviewedAt: decision.reviewedAt } : null;

// The AI report for the hospital and admin (null = not checked yet)
const aiReport = (report?: AiVerificationReport) =>
  report
    ? {
        status: report.status,
        score: report.score,
        summary: report.summary,
        flags: report.flags,
        checks: report.checks,
        documentsRead: report.documentsRead,
        model: report.model,
        error: report.error,
        checkedAt: report.checkedAt,
      }
    : null;

// Campaign progress. Donations do not exist yet, so this is 0.
// When payments are added, this is the ONE place to change (sum the donations of this campaign).
const progressOf = (_r: IMedicalRequest) => ({ raisedAmount: 0, donorCount: 0 });

export default class MedicalRequestMapper {
  // One row in the patient's "My medical requests"
  static toSummary(r: IMedicalRequest) {
    return {
      _id: r._id,
      campaignTitle: r.campaignTitle,
      patientName: r.patientName,
      medicalCondition: r.medicalCondition,
      hospitalName: r.hospitalName,
      fundraisingGoal: r.fundraisingGoal,
      deadline: r.deadline,
      urgency: r.urgency ?? 'normal',
      status: r.status,
      rejectionReason: r.rejectionReason,
      createdAt: r.createdAt,
      reviewedAt: r.reviewedAt,
    };
  }

  // Full details for the patient who owns it
  static toDetail(r: IMedicalRequest) {
    return {
      ...MedicalRequestMapper.toSummary(r),
      ...progressOf(r),
      hospitalId: r.hospitalId,
      dateOfBirth: r.dateOfBirth,
      gender: r.gender,
      bloodGroup: r.bloodGroup,
      phone: r.phone,
      email: r.email,
      address: r.address,
      city: r.city,
      state: r.state,
      pincode: r.pincode,
      diagnosisDate: r.diagnosisDate,
      treatmentType: r.treatmentType,
      doctorName: r.doctorName,
      treatmentDate: r.treatmentDate,
      medicalDescription: r.medicalDescription,
      estimatedTreatmentCost: r.estimatedTreatmentCost,
      insuranceCoverage: r.insuranceCoverage,
      familyContribution: r.familyContribution,
      campaignStory: r.campaignStory,
      documents: documentFlags(r),
    };
  }

  // One row in the hospital's request list
  static toReviewListItem(r: IMedicalRequest) {
    return {
      _id: r._id,
      patientName: r.patientName,
      medicalCondition: r.medicalCondition,
      treatmentType: r.treatmentType,
      hospitalName: r.hospitalName,
      fundraisingGoal: r.fundraisingGoal,
      status: r.status,
      createdAt: r.createdAt,
    };
  }

  // Everything the hospital (or admin) needs to decide
  static toReviewDetail(r: IMedicalRequest) {
    return {
      ...MedicalRequestMapper.toDetail(r),
      patientAge: ageToday(r.dateOfBirth),
      hospitalReview: review(r.hospitalReview),
      adminReview: review(r.adminReview),
      aiVerification: aiReport(r.aiVerification),
    };
  }

  // What every logged-in user may see about an APPROVED patient: the campaign, the disease
  // and the hospital's review. No contact details, address, money breakdown or documents.
  static toCampaign(r: IMedicalRequest) {
    const hospitalApproved = r.hospitalReview?.decision === 'approved';
    return {
      _id: r._id,
      campaignTitle: r.campaignTitle,
      campaignStory: r.campaignStory,
      medicalCondition: r.medicalCondition,
      treatmentType: r.treatmentType,
      diagnosisDate: r.diagnosisDate,
      treatmentDate: r.treatmentDate, // expected operation date
      urgency: r.urgency ?? 'normal', // old requests have no value: they count as normal
      hospitalName: r.hospitalName,
      verifiedBy: hospitalApproved ? 'hospital' : 'admin', // who approved it (the admin can approve too)
      hospitalReviewNote: hospitalApproved ? r.hospitalReview?.note ?? '' : '',
      verifiedAt: r.reviewedAt,
      fundraisingGoal: r.fundraisingGoal,
      deadline: r.deadline,
      ...progressOf(r),
      hasPhoto: Boolean(r.patientPhoto),
    };
  }
}

// Named shapes of what the mapper returns (used by the service interfaces)
export type MedicalRequestSummaryDTO = ReturnType<typeof MedicalRequestMapper.toSummary>;
export type MedicalRequestDetailDTO = ReturnType<typeof MedicalRequestMapper.toDetail>;
export type ReviewListItemDTO = ReturnType<typeof MedicalRequestMapper.toReviewListItem>;
export type ReviewDetailDTO = ReturnType<typeof MedicalRequestMapper.toReviewDetail>;
export type CampaignDTO = ReturnType<typeof MedicalRequestMapper.toCampaign>;