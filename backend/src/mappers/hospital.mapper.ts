import IHospital from '../interfaces/models/hospital.interface';

export default class HospitalMapper {
  // Safe data for the hospital itself (login profile, status page)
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

  // Basic public details a user sees in the hospital list (no documents, bank or representative data)
  static toDirectory(h: IHospital) {
    return {
      _id: h._id,
      hospitalName: h.hospitalName,
      yearEstablished: h.yearEstablished,
      phone: h.phone,
      website: h.website,
      address: h.address,
      city: h.city,
      district: h.district,
      state: h.state,
      pincode: h.pincode,
    };
  }

  // Everything the admin needs to review a hospital (never the password or account number)
  static toAdmin(h: IHospital) {
    return {
      ...HospitalMapper.toPublic(h),
      yearEstablished: h.yearEstablished,
      representativeDesignation: h.representativeDesignation,
      representativePhone: h.representativePhone,
      bank: {
        accountHolderName: h.accountHolderName,
        bankName: h.bankName,
        ifscCode: h.ifscCode,
        accountType: h.accountType,
      },
      verifiedAt: h.verifiedAt,
      autoVerification: h.autoVerification ?? null, // public-data check report
      documents: {
        registrationCertificate: h.registrationCertificate,
        license: h.license,
        idProof: h.idProof,
        addressProof: h.addressProof,
        bankProof: h.bankProof,
        nabhCertificate: h.nabhCertificate,
        governmentCertificate: h.governmentCertificate,
      },
    };
  }
}


// Named shapes of what the mapper returns (used by the service interfaces)
export type HospitalPublicDTO = ReturnType<typeof HospitalMapper.toPublic>;
export type HospitalDirectoryDTO = ReturnType<typeof HospitalMapper.toDirectory>;
export type HospitalAdminDTO = ReturnType<typeof HospitalMapper.toAdmin>;