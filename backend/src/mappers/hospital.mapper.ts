import IHospital from '../interfaces/models/hospital.interface';

export default class HospitalMapper {
  static toPublic(h: IHospital) {
    return {
      _id: h._id,
      hospitalName: h.hospitalName,
      registrationNumber: h.registrationNumber,
      representativeName: h.representativeName,
      representativeEmail: h.representativeEmail,
      phone: h.phone,
      address: h.address,
      city: h.city,
      district: h.district,
      state: h.state,
      pincode: h.pincode,
      website: h.website,
      verificationStatus: h.verificationStatus,
      rejectionReason: h.rejectionReason,
      isEmailVerified: h.isEmailVerified,
      isBlocked: h.isBlocked,
      createdAt: h.createdAt,
    };
  }

  // Admin also needs the uploaded document names to review them
  static toAdmin(h: IHospital) {
    return {
      ...HospitalMapper.toPublic(h),
      documents: {
        registrationCertificate: h.registrationCertificate,
        license: h.license,
        idProof: h.idProof,
        addressProof: h.addressProof,
        nabhCertificate: h.nabhCertificate,
        governmentCertificate: h.governmentCertificate,
        bankProof: h.bankProof,
      },
    };
  }
}