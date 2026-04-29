import { pgTable, text, timestamp, integer, boolean, decimal, uuid } from "drizzle-orm/pg-core"

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("lawyer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
})

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export const lawyers = pgTable("lawyers", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  ibpNumber: text("ibp_number").notNull().unique(),
  fullName: text("full_name").notNull(),
  firmOrganization: text("firm_organization"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  region: text("region"),
  complianceStatus: text("compliance_status").notNull().default("in_progress"),
  verificationStatus: text("verification_status").notNull().default("pending"),
  exclusionStatus: boolean("exclusion_status").notNull().default(false),
  exclusionBasis: text("exclusion_basis"),
  exclusionDate: timestamp("exclusion_date"),
  hoursRendered: decimal("hours_rendered", { precision: 8, scale: 2 }).notNull().default("0"),
  hoursRequired: decimal("hours_required", { precision: 8, scale: 2 }).notNull().default("60"),
  organizationId: uuid("organization_id"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const registeredOrganizations = pgTable("registered_organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  type: text("type").notNull().default("law_firm"),
  coordinatorName: text("coordinator_name"),
  coordinatorEmail: text("coordinator_email"),
  coordinatorPhone: text("coordinator_phone"),
  accreditationNumber: text("accreditation_number"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const qualifiedBeneficiaries = pgTable("qualified_beneficiaries", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: text("full_name").notNull(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  address: text("address"),
  status: text("status").notNull().default("pending"),
  eligibilityBasis: text("eligibility_basis"),
  dswdCertification: text("dswd_certification"),
  barangayIndigencyCert: text("barangay_indigency_cert"),
  consentStatus: text("consent_status").notNull().default("not_provided"),
  consentDocument: text("consent_document"),
  rejectionRemarks: text("rejection_remarks"),
  reviewedBy: text("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const cases = pgTable("cases", {
  id: uuid("id").primaryKey().defaultRandom(),
  caseNumber: text("case_number").notNull().unique(),
  beneficiaryId: uuid("beneficiary_id").notNull().references(() => qualifiedBeneficiaries.id),
  lawyerId: uuid("lawyer_id").notNull().references(() => lawyers.id),
  serviceType: text("service_type").notNull(),
  status: text("status").notNull().default("open"),
  title: text("title").notNull(),
  description: text("description"),
  filedDate: timestamp("filed_date").defaultNow(),
  closedDate: timestamp("closed_date"),
  totalHours: decimal("total_hours", { precision: 8, scale: 2 }).notNull().default("0"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const serviceLogs = pgTable("service_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  caseId: uuid("case_id").notNull().references(() => cases.id, { onDelete: "cascade" }),
  lawyerId: uuid("lawyer_id").notNull().references(() => lawyers.id),
  activityDescription: text("activity_description").notNull(),
  serviceDate: timestamp("service_date").notNull(),
  hoursRendered: decimal("hours_rendered", { precision: 8, scale: 2 }).notNull(),
  submissionStatus: text("submission_status").notNull().default("pending"),
  remarks: text("remarks"),
  reviewedBy: text("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const financialContributions = pgTable("financial_contributions", {
  id: uuid("id").primaryKey().defaultRandom(),
  lawyerId: uuid("lawyer_id").notNull().references(() => lawyers.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  contributionDate: timestamp("contribution_date").notNull(),
  equivalentHours: decimal("equivalent_hours", { precision: 8, scale: 2 }).notNull(),
  rateApplied: decimal("rate_applied", { precision: 10, scale: 2 }),
  remittanceStatus: text("remittance_status").notNull().default("pending"),
  receiptNumber: text("receipt_number"),
  isAbroad: boolean("is_abroad").notNull().default(false),
  substitutionPercentage: decimal("substitution_percentage", { precision: 5, scale: 2 }),
  compliancePeriod: text("compliance_period").notNull().default("2025-2027"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const disbursements = pgTable("disbursements", {
  id: uuid("id").primaryKey().defaultRandom(),
  payee: text("payee").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  disbursementDate: timestamp("disbursement_date").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  supportingDocument: text("supporting_document"),
  approvedBy: text("approved_by"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const certificates = pgTable("certificates", {
  id: uuid("id").primaryKey().defaultRandom(),
  certificateNumber: text("certificate_number").notNull().unique(),
  lawyerId: uuid("lawyer_id").notNull().references(() => lawyers.id),
  caseId: uuid("case_id").references(() => cases.id),
  type: text("type").notNull(),
  issueDate: timestamp("issue_date").notNull().defaultNow(),
  compliancePeriod: text("compliance_period").notNull().default("2025-2027"),
  status: text("status").notNull().default("issued"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

export const noticesOfDeficiency = pgTable("notices_of_deficiency", {
  id: uuid("id").primaryKey().defaultRandom(),
  lawyerId: uuid("lawyer_id").notNull().references(() => lawyers.id),
  issueDate: timestamp("issue_date").notNull().defaultNow(),
  hoursRendered: decimal("hours_rendered", { precision: 8, scale: 2 }).notNull(),
  hoursRequired: decimal("hours_required", { precision: 8, scale: 2 }).notNull().default("60"),
  gracePeriodEnd: timestamp("grace_period_end").notNull(),
  status: text("status").notNull().default("issued"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id"),
  userEmail: text("user_email"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  details: text("details"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

export const schema = {
  users, sessions, accounts, verifications,
  lawyers, registeredOrganizations, qualifiedBeneficiaries,
  cases, serviceLogs, financialContributions, disbursements,
  certificates, noticesOfDeficiency, auditLogs,
}
