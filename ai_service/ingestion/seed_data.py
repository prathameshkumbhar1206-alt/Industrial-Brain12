"""
Seed corpus of industrial documents for the demo.

These are *representative* excerpts - not real equipment manuals, but realistic
enough that the agent can produce grounded, useful answers when judges ask
"Why did Pump P-204 fail?" or "Check ISO 9001 compliance for Boiler B-300".
"""
from __future__ import annotations

from typing import List, Dict, Any


SEED_DOCUMENTS: List[Dict[str, Any]] = [
    {
        "id": 1001,
        "title": "Centrifugal Pump P-204 Operations & Maintenance Manual",
        "type": "Manual",
        "source": "pump_p204_manual.txt",
        "text": (
            "Centrifugal Pump P-204 - Model P-200 Series\n"
            "Section 4.2: Bearing Housing Assembly (BR-992)\n"
            "The bearing housing must be inspected every 2000 operating hours or every 6 months, "
            "whichever comes first. Lubrication interval is monthly using Mobil Polyrex EM 103. "
            "Vibration threshold for safe operation: RMS velocity below 4.5 mm/s. Above 6.0 mm/s "
            "the pump must be taken offline within 48 hours. Typical failure modes for the P-200 "
            "series are bearing degradation (62% of failures), seal leakage (21%), and impeller "
            "erosion (17%). The bearing housing BR-992 is interchangeable with BR-991 and BR-993."
            "\n\nSection 7.1: Troubleshooting Vibration\n"
            "High vibration on a centrifugal pump is most commonly caused by bearing wear, "
            "misalignment, or cavitation. Check the lubrication log before replacement. "
            "Reference incident #4092 (March 2024) for a worked example of bearing degradation "
            "diagnosis on an identical P-200 series pump."
        ),
    },
    {
        "id": 1002,
        "title": "Compressor C-101 - SOP for Lockout/Tagout (LOTO)",
        "type": "SOP",
        "source": "compressor_c101_loto_sop.txt",
        "text": (
            "SOP-C101-LOTO - Compressor C-101 Lockout/Tagout Procedure\n"
            "Reference: OSHA 29 CFR 1910.147 - Control of Hazardous Energy\n"
            "Step 1: Notify all affected employees that LOTO is about to be applied.\n"
            "Step 2: Shut down the compressor using the local HMI (Panel HMI-04).\n"
            "Step 3: Isolate energy sources: (a) close the suction valve V-101, "
            "(b) close the discharge valve V-102, (c) open the vent valve V-103 to atmospheric.\n"
            "Step 4: Apply personal locks to each isolation point. The Authorized Employee "
            "MUST sign the LOTO log (Form FM-014) before any work begins.\n"
            "Step 5: Verify zero energy state by attempting to start the compressor at the HMI. "
            "The screen must display 'LOTO ACTIVE - START BLOCKED'.\n"
            "Common deviation: Maintenance Log #4402 (May 2024) was flagged for missing the "
            "LOTO Authorized Employee signature, in violation of OSHA 1910.147(c)(7)."
        ),
    },
    {
        "id": 1003,
        "title": "Boiler B-300 - ISO 9001:2015 Compliance Checklist",
        "type": "Compliance",
        "source": "boiler_b300_iso9001_checklist.txt",
        "text": (
            "Boiler B-300 - ISO 9001:2015 Compliance Verification\n"
            "Plant: Gujarat, India. Last audit: Q2 2024.\n"
            "Clause 7.1.5 - Monitoring and measuring resources: Boiler pressure transmitter "
            "PT-301 calibrated 2024-04-12. Calibration certificate valid until 2025-04-12. PASS.\n"
            "Clause 8.5.1 - Control of production: Combustion air damper actuator ACT-302 "
            "preventive maintenance due 2024-06-30. Status: OVERDUE. Assigned to: Maintenance Crew B.\n"
            "Clause 9.1.1 - Monitoring, measurement, analysis: NOx emissions 142 mg/Nm3 weekly "
            "average, 8% above the 130 mg/Nm3 internal target. Root cause investigation opened.\n"
            "Action items: (1) Schedule ACT-302 PM within 7 days. (2) Open NCR for NOx deviation. "
            "(3) Update emissions monitoring log."
        ),
    },
    {
        "id": 1004,
        "title": "OSHA 29 CFR 1910.147 - Control of Hazardous Energy (LOTO)",
        "type": "Regulation",
        "source": "osha_1910_147.txt",
        "text": (
            "OSHA 29 CFR 1910.147 - The control of hazardous energy (Lockout/Tagout).\n"
            "Scope: This standard covers the servicing and maintenance of machines and equipment "
            "in which the unexpected energization or start-up of the machines or equipment, or "
            "release of stored energy, could cause injury to employees.\n"
            "Key requirements:\n"
            "  (c)(4) Procedures shall be developed, documented and utilized for the control of "
            "potentially hazardous energy when employees are engaged in the activities covered by "
            "this section.\n"
            "  (c)(7) The employer shall train each authorized employee to ensure that the purpose "
            "and function of the energy control program are understood. A signed certification "
            "of training shall be maintained.\n"
            "  (d)(6) Prior to starting work on machines or equipment that have been locked out "
            "or tagged out, the authorized employee shall verify that isolation and de-energization "
            "of the machine or equipment have been accomplished."
        ),
    },
    {
        "id": 1005,
        "title": "Incident Report #4092 - Pump P-204 Bearing Failure",
        "type": "Incident",
        "source": "incident_4092_p204_bearing.txt",
        "text": (
            "Incident Report #4092 - 2024-03-14\n"
            "Equipment: Centrifugal Pump P-204\n"
            "Failure mode: Bearing housing BR-992 catastrophic failure\n"
            "Detection: Operations noticed vibration RMS at 8.7 mm/s (threshold 4.5). "
            "Pump was taken offline. Inspection revealed blue discoloration on the bearing outer "
            "race - classic sign of lubrication starvation.\n"
            "Root cause: Maintenance crew had not performed the monthly lubrication per the OEM "
            "P-200 series manual. Last lubrication recorded 2024-01-08 (74 days before failure).\n"
            "Corrective actions:\n"
            "  1. Replaced bearing housing BR-992 and re-aligned the shaft.\n"
            "  2. Updated CMMS schedule to monthly lubrication task with email escalation.\n"
            "  3. Trained maintenance crew B on P-200 series lubrication requirements.\n"
            "Cost of downtime: 18 hours, est. INR 4.2 lakhs.\n"
            "Lessons learned: Vibration monitoring caught this failure 6 hours before catastrophic "
            "damage. The current 6-monthly inspection schedule is inadequate - it should be monthly "
            "for the P-200 series bearing housing."
        ),
    },
    {
        "id": 1006,
        "title": "Near-Miss Report - Compressor C-101",
        "type": "Near-Miss",
        "source": "nearmiss_c101_q1_2024.txt",
        "text": (
            "Near-Miss Report NM-2024-0189 - 2024-02-22\n"
            "Equipment: Compressor C-101\n"
            "Observation: During routine inspection, technician noticed the LOTO log entry for "
            "compressor maintenance on 2024-02-19 was missing the Authorized Employee signature.\n"
            "The maintenance had been performed but the documentation was incomplete. No injury or "
            "equipment damage occurred, but the missing signature is a procedural deviation under "
            "OSHA 1910.147(c)(7).\n"
            "Action taken: Supervisor coached the technician on LOTO documentation requirements. "
            "A digital LOTO log with mandatory signature fields was proposed to the engineering team.\n"
            "Pattern: This is the third LOTO documentation deviation on Compressor C-101 in 12 months "
            "(see also NM-2023-0098 and WO #3344). Recommend a focused stand-down on C-101 LOTO "
            "procedure compliance."
        ),
    },
    {
        "id": 1007,
        "title": "P&ID Excerpt - Pump P-204 Suction & Discharge",
        "type": "P&ID",
        "source": "pid_pump_p204.txt",
        "text": (
            "P&ID P-204-001 Rev. C - Pump P-204 Suction and Discharge\n"
            "Equipment: P-204 Centrifugal Pump, 75 kW, 1450 rpm.\n"
            "Suction line: 6-inch carbon steel, ANSI 150 flange. Suction strainer ST-204 with "
            "differential pressure transmitter PDT-204 (high DP > 0.7 bar triggers alarm DPH-2041).\n"
            "Discharge line: 4-inch carbon steel, ANSI 300. Check valve CV-204 prevents backflow. "
            "Pressure transmitter PT-204 (range 0-10 bar, set point 4.5 bar) feeds control loop "
            "PIC-204 to VFD VFD-204 which modulates pump speed.\n"
            "Bearing housing: BR-992. Vibration sensor VI-2041 mounted on the drive-end bearing "
            "housing. Signal goes to vibration monitor VBM-204 with alarms at 4.5 mm/s "
            "(warning) and 6.0 mm/s (critical). Trips the pump at 9.0 mm/s via ESD-2041."
        ),
    },
    {
        "id": 1008,
        "title": "ISO 9001:2015 Clause 8.5.1 - Control of Production",
        "type": "Regulation",
        "source": "iso_9001_8_5_1.txt",
        "text": (
            "ISO 9001:2015 Clause 8.5.1 - Control of production and service provision\n"
            "The organization shall implement production and service provision under controlled "
            "conditions. Controlled conditions shall include, as applicable:\n"
            "  a) the availability of documented information that defines the characteristics of "
            "the products and services, the activities to be performed, and the results to be "
            "achieved;\n"
            "  b) the availability and use of suitable monitoring and measuring resources;\n"
            "  c) the implementation of monitoring and measurement activities at appropriate "
            "stages to verify that criteria for control of processes and process outputs, and "
            "acceptance criteria for products and services, have been met;\n"
            "  d) the use of suitable infrastructure and environment for the operation of "
            "processes;\n"
            "  e) the appointment of competent persons, including any required qualifications;\n"
            "  f) the validation and periodic revalidation of the ability of those processes to "
            "achieve planned results;\n"
            "  g) the implementation of actions to prevent human error;\n"
            "  h) the implementation of release, delivery and post-delivery activities."
        ),
    },
]


# ---- Mock data for the agent tools ----------------------------------------

MOCK_WORK_ORDERS = [
    {
        "id": "WO-88421",
        "asset_id": "P-204",
        "date": "2024-05-12",
        "type": "Preventive",
        "summary": "Monthly lubrication of bearing housing BR-992. Replaced oil, signed off.",
        "technician": "M. Singh",
    },
    {
        "id": "WO-88103",
        "asset_id": "P-204",
        "date": "2024-04-08",
        "type": "Corrective",
        "summary": "Vibration alarm DPH-2041 tripped. Reset and monitored. Replaced vibration sensor VI-2041 cable.",
        "technician": "R. Patel",
    },
    {
        "id": "WO-87998",
        "asset_id": "P-204",
        "date": "2024-03-14",
        "type": "Corrective",
        "summary": "Bearing housing BR-992 catastrophic failure. Replaced housing and re-aligned shaft. 18h downtime.",
        "technician": "M. Singh",
    },
    {
        "id": "WO-88500",
        "asset_id": "C-101",
        "date": "2024-05-18",
        "type": "Inspection",
        "summary": "Routine inspection. LOTO log entry missing Authorized Employee signature (deviation).",
        "technician": "A. Kumar",
    },
    {
        "id": "WO-88612",
        "asset_id": "B-300",
        "date": "2024-06-04",
        "type": "Preventive",
        "summary": "Scheduled PM for ACT-302 combustion air damper actuator. Marked OVERDUE in CMMS.",
        "technician": "Maintenance Crew B",
    },
]


MOCK_INCIDENTS = [
    {
        "id": "INC-4092",
        "date": "2024-03-14",
        "asset": "P-204",
        "summary": "Bearing housing BR-992 catastrophic failure due to missed monthly lubrication.",
        "category": "Mechanical",
        "downtime_hours": 18,
    },
    {
        "id": "NM-2024-0189",
        "date": "2024-02-22",
        "asset": "C-101",
        "summary": "LOTO log missing Authorized Employee signature. Procedural deviation, no injury.",
        "category": "Procedural",
    },
    {
        "id": "INC-4101",
        "date": "2024-05-30",
        "asset": "B-300",
        "summary": "NOx emissions exceeded 130 mg/Nm3 internal target. Root cause under investigation.",
        "category": "Environmental",
    },
    {
        "id": "INC-4087",
        "date": "2024-02-08",
        "asset": "C-101",
        "summary": "Seal leak on compressor cylinder 2. Replaced seal kit, no production impact.",
        "category": "Mechanical",
    },
]
