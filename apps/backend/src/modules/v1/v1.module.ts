import { Module } from "@nestjs/common"
import { LawyersModule } from "./lawyers/lawyers.module"
import { BeneficiariesModule } from "./beneficiaries/beneficiaries.module"
import { CasesModule } from "./cases/cases.module"
import { ServiceLogsModule } from "./service-logs/service-logs.module"
import { ContributionsModule } from "./contributions/contributions.module"
import { DisbursementsModule } from "./disbursements/disbursements.module"
import { CertificatesModule } from "./certificates/certificates.module"
import { NoticesModule } from "./notices/notices.module"
import { AuditLogsModule } from "./audit-logs/audit-logs.module"

@Module({
  imports: [
    LawyersModule,
    BeneficiariesModule,
    CasesModule,
    ServiceLogsModule,
    ContributionsModule,
    DisbursementsModule,
    CertificatesModule,
    NoticesModule,
    AuditLogsModule,
  ],
})
export class V1Module {}
