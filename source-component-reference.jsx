import React, { useState } from "react";
import {
  LayoutDashboard, Activity, Truck, Building2, Route, Users, Database, MessageSquare,
  Layers, ChevronRight, ChevronDown, X, AlertTriangle, CheckCircle2, Fingerprint, RefreshCw,
  Sparkles, ShoppingCart, Plus, Minus, Mail, Loader2, LogOut, ShieldCheck, Smartphone,
  Crown, Briefcase, Factory, ArrowUp, ArrowDown, Minus as MinusIcon, Link2, Play, RotateCcw,
  Home, Gauge, Send, Workflow, Menu, Filter
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";

/* ================================================================== */
/* SHARED DATA                                                          */
/* ================================================================== */

const RAG = {
  green: { text: "text-emerald-600", bg: "bg-emerald-500", soft: "bg-emerald-50", border: "border-emerald-200", label: "Normal" },
  amber: { text: "text-amber-600", bg: "bg-amber-500", soft: "bg-amber-50", border: "border-amber-200", label: "Watch" },
  red: { text: "text-red-600", bg: "bg-red-500", soft: "bg-red-50", border: "border-red-200", label: "Critical" },
};

const hygiene = {
  sku: { value: 3.2, unit: "%", target: "≤ 2.0%", status: "amber", trend: [2.1, 2.4, 2.6, 2.9, 3.0, 3.1, 3.2], goodWhen: "down" },
  syncLag: { value: 8, unit: "s", target: "≤ 15s", status: "green", trend: [14, 13, 11, 10, 9, 8, 8], goodWhen: "down" },
  auditError: { value: 0.3, unit: "%", target: "≤ 0.5%", status: "green", trend: [0.6, 0.5, 0.45, 0.4, 0.35, 0.32, 0.3], goodWhen: "down" },
};

const WEEKS = Array.from({ length: 12 }, (_, i) => `W${i + 1}`);

/* Global "slice and dice" filters — facility + time range, read anywhere via useContext */
const FilterContext = React.createContext({ facility: "all", weeks: 12 });
function sliceWeeks(trend, weeks) {
  const t = trend.slice(-weeks);
  const w = WEEKS.slice(-weeks);
  return t.map((v, i) => ({ week: w[i], v }));
}

function genTrend(start, end, vol = 0, seedOffset = 0) {
  let seed = 17 + seedOffset * 13;
  const out = [];
  for (let i = 0; i < 12; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const noise = (seed / 233280 - 0.5) * vol;
    const base = start + (end - start) * (i / 11);
    out.push(Math.round((base + noise) * 100) / 100);
  }
  return out;
}
function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h % 10000;
}

const FACILITIES = ["Bhiwandi DC1", "Chakan FC2 (Pune)", "Sri City SEZ", "Bengaluru Outer Ring"];
const equipment = { name: "HUB Reach Truck — RT-16i", unitPrice: 1850000, leaseMonthly: 38000 };

/* ---- KPI Category definitions ---- */

const kpiCategories = [
  {
    id: "process", label: "Process Optimization", icon: Activity,
    macro: { label: "Avg Picks per Hour", unit: "", target: "≥ 120", targetValue: 120, status: "amber", goodWhen: "up", trend: genTrend(128, 116, 4, 1), link: { to: "logistics", label: "Order-to-Dispatch Time" } },
    breakdown: { label: "Facility", items: FACILITIES.map((f, i) => ({ name: f, trend: genTrend(124 - i * 3, 112 + i * 2, 4, 10 + i) })) },
    subKPIs: [
      { label: "Errors per 100 Picks", unit: "", target: "≤ 1.5", targetValue: 1.5, status: "red", goodWhen: "down", trend: genTrend(1.1, 2.3, 0.2, 21), link: { to: "resource", label: "ROI per Shift Block" } },
      { label: "Dual-Pick Success Rate", unit: "%", target: "≥ 95%", targetValue: 95, status: "green", goodWhen: "up", trend: genTrend(92, 96, 1, 22) },
    ],
    supportKPIs: [
      { label: "Path Optimization Score", unit: "", target: "≥ 80", targetValue: 80, status: "amber", goodWhen: "up", trend: genTrend(84, 78, 2, 23) },
      { label: "SKUs per Pick List", unit: "", target: "~ 6.0", targetValue: 6, status: "green", goodWhen: "down", trend: genTrend(6.0, 6.3, 0.3, 24) },
    ],
    derivedKPIs: [
      { label: "Picks per KM Walked", unit: "", status: "green", goodWhen: "up", trend: genTrend(17, 18.4, 0.5, 25) },
      { label: "Pick-to-Pack Handoff Time", unit: " min", status: "amber", goodWhen: "down", trend: genTrend(5.8, 6.8, 0.3, 26) },
      { label: "Zone-Based Picking Delay Index", unit: "", status: "red", goodWhen: "down", trend: genTrend(1.0, 1.32, 0.1, 27) },
    ],
    derivedDetailChart: {
      title: "Picks per Hour — Zone C, Current Shift", type: "line", xKey: "hour", yKey: "picks", targetValue: 120,
      data: [{ hour: "06:00", picks: 132 }, { hour: "08:00", picks: 128 }, { hour: "10:00", picks: 124 }, { hour: "12:00", picks: 118 }, { hour: "14:00", picks: 108 }, { hour: "16:00", picks: 101 }, { hour: "18:00", picks: 96 }, { hour: "20:00", picks: 110 }],
    },
    insight: {
      severity: "red", title: "Zone C picking rate has dropped 27% since midday",
      description: "Errors per 100 picks in Zone C have risen alongside the throughput decline. Reassign 2 pickers from Zone A to Zone C for the 14:00–18:00 window to restore the 120 picks/hr target.",
      rootCause: "Zone C lost one experienced picker to a shift swap at 13:00. The replacement operator's pick-path adherence is 22% lower, increasing handoff time and error rate, which compounds the throughput drop.",
      expectedImpact: "Reassigning 2 pickers from Zone A (currently at 134 picks/hr, above target) is projected to restore Zone C to ~121 picks/hr within one shift, with Zone A remaining above target at ~126 picks/hr.",
      forecast: "Without intervention, Zone C throughput is forecast to fall below 85 picks/hr by end of shift, carrying the SLA breach into tomorrow's morning wave.",
      primaryLabel: "Reassign Pickers", action: { type: "reallocate", title: "Reassign 2 Pickers — Zone A → Zone C", context: "Move 2 pickers from Zone A (134 picks/hr, surplus capacity) to Zone C (87 picks/hr, understaffed) for the 14:00–18:00 window.", impact: "Projected Zone C throughput recovers to ~121 picks/hr within one shift; Zone A remains above target at ~126 picks/hr.", confirmLabel: "Approve Reassignment", successText: "Reassignment order sent to Shift Supervisor — 2 pickers moving from Zone A to Zone C for 14:00–18:00." },
    },
  },
  {
    id: "equipment", label: "Warehouse Equipment", icon: Truck,
    macro: { label: "Fleet Utilization Rate", unit: "%", target: "≥ 75%", targetValue: 75, status: "green", goodWhen: "up", trend: genTrend(70, 78, 2, 31) },
    breakdown: { label: "Facility", items: FACILITIES.map((f, i) => ({ name: f, trend: genTrend(68 + i * 2, 76 + i * 2, 2, 40 + i) })) },
    subKPIs: [
      { label: "Avg Hours Used / Shift", unit: " hrs", target: "≥ 6.5 hrs", targetValue: 6.5, status: "amber", goodWhen: "up", trend: genTrend(6.8, 6.2, 0.3, 32) },
      { label: "Idle Time % of Shift", unit: "%", target: "≤ 15%", targetValue: 15, status: "amber", goodWhen: "down", trend: genTrend(12, 17, 1, 33) },
    ],
    supportKPIs: [
      { label: "Load vs No-Load Run Ratio", unit: "", target: "≥ 0.70", targetValue: 0.7, status: "green", goodWhen: "up", trend: genTrend(0.65, 0.74, 0.03, 34) },
      { label: "Operator-Shift Mapping", unit: "%", target: "100%", targetValue: 100, status: "green", goodWhen: "up", trend: genTrend(92, 97, 1, 35) },
    ],
    derivedKPIs: [
      { label: "ROI per Machine Hour", unit: " ₹", status: "green", goodWhen: "up", trend: genTrend(128, 142, 4, 36) },
      { label: "Peak vs Off-Peak Usage Delta", unit: "%", status: "amber", goodWhen: "down", trend: genTrend(28, 34, 2, 37) },
      { label: "Equipment Sharing Frequency", unit: "/day", status: "green", goodWhen: "up", trend: genTrend(1.8, 2.1, 0.1, 38) },
    ],
    derivedDetailChart: {
      title: "Hourly Utilization — FL-042 vs Fleet Average", type: "compare", xKey: "hour",
      series: [{ key: "fl042", label: "FL-042", color: "#ef4444" }, { key: "fleet", label: "Fleet Avg", color: "#0ea5e9" }],
      data: [
        { hour: "06:00", fl042: 96, fleet: 68 }, { hour: "08:00", fl042: 99, fleet: 74 }, { hour: "10:00", fl042: 100, fleet: 78 }, { hour: "12:00", fl042: 99, fleet: 80 },
        { hour: "14:00", fl042: 100, fleet: 77 }, { hour: "16:00", fl042: 99, fleet: 75 }, { hour: "18:00", fl042: 100, fleet: 72 }, { hour: "20:00", fl042: 98, fleet: 66 },
      ],
    },
    insight: {
      severity: "red", title: "FL-042 has run at ~99% utilization for 2 consecutive shifts with critical thermal load",
      description: "Continuous high utilization without a charging or swap break has pushed motor thermal load to 90°C and battery SoH to 58%.",
      rootCause: "FL-042 was assigned both the day and night Aisle C routes after VNA-01 went into scheduled maintenance, removing its only charging window. Thermal load has climbed steadily for 16 hours straight.",
      expectedImpact: "A new unit (₹28.5L CAPEX) removes the risk permanently but ties up capital. A HUB Battery Swap Bay (₹42,000/month OPEX) restores a safe duty cycle within one shift and breaks even against CAPEX only after Month 68.",
      forecast: "At the current duty cycle, FL-042's battery SoH is forecast to drop below 50% within 8 hours, triggering a mandatory maintenance lockout mid-shift.",
      primaryLabel: "Run ROI Analysis", action: { type: "roi" },
    },
  },
  {
    id: "racking", label: "Racking Systems", icon: Building2,
    macro: { label: "Rack Space Utilization", unit: "%", target: "≤ 85%", targetValue: 85, status: "amber", goodWhen: "down", trend: genTrend(78, 86, 2, 51) },
    breakdown: { label: "Facility", items: FACILITIES.map((f, i) => ({ name: f, trend: genTrend(74 + i * 2, 82 + i * 2, 2, 60 + i) })) },
    subKPIs: [
      { label: "Slotting Accuracy Rate", unit: "%", target: "≥ 98%", targetValue: 98, status: "green", goodWhen: "up", trend: genTrend(96, 98.4, 0.3, 52), link: { to: "process", label: "Errors per 100 Picks" } },
      { label: "SKU Density per Rack", unit: " SKUs", target: "~ 24", targetValue: 24, status: "green", goodWhen: "up", trend: genTrend(22, 24.5, 0.5, 53) },
    ],
    supportKPIs: [
      { label: "Peak vs Avg Load Fill", unit: "%", target: "≤ 90%", targetValue: 90, status: "amber", goodWhen: "down", trend: genTrend(82, 91, 1.5, 54) },
      { label: "Unused Positions", unit: " slots", target: "trending down", status: "green", goodWhen: "down", trend: genTrend(64, 42, 3, 55) },
    ],
    derivedKPIs: [
      { label: "Cost per m³ Utilized", unit: " ₹", status: "green", goodWhen: "down", trend: genTrend(440, 410, 8, 56) },
      { label: "Pallet Slot Reallocation Success", unit: "%", status: "amber", goodWhen: "up", trend: genTrend(91, 88, 1, 57) },
      { label: "Monthly Space Gain Post-Reallocation", unit: " m³", status: "green", goodWhen: "up", trend: genTrend(96, 124, 5, 58) },
    ],
    derivedDetailChart: {
      title: "Bay Utilization — Aisle B (% of rated capacity)", type: "bar", xKey: "bay", yKey: "util", targetValue: 90,
      data: [{ bay: "B-01", util: 78 }, { bay: "B-02", util: 84 }, { bay: "B-03", util: 91 }, { bay: "B-04", util: 76 }, { bay: "B-05", util: 93 }, { bay: "B-06", util: 81 }, { bay: "B-07", util: 88 }, { bay: "B-08", util: 92 }],
    },
    insight: {
      severity: "red", title: "3 bays in Aisle B exceed 90% load fill, approaching EN 15635 limits",
      description: "Continued growth at the current pace risks structural non-conformance within 4 weeks.",
      rootCause: "SKU velocity for the FMCG promo lines has concentrated 38% of new inbound pallets into Aisle B over the last 3 weeks, while Aisle E (62% utilized) has absorbed almost none of the overflow.",
      expectedImpact: "Reallocating ~120 pallet positions from Aisle B to Aisle E brings both aisles to ~78% utilization, restoring headroom below the 90% EN 15635 watch threshold.",
      forecast: "At the current inbound rate, Aisle B is forecast to exceed 95% utilization within 9 days, triggering an EN 15635 non-conformance flag.",
      primaryLabel: "Schedule Reallocation", action: { type: "reallocate", title: "Reallocate Pallet Positions — Aisle B → Aisle E", context: "Move ~120 pallet positions from Aisle B (currently 91% avg fill) to Aisle E (62% fill) over the next 48 hours.", impact: "Both aisles reach ~78% utilization, restoring headroom below the 90% EN 15635 watch threshold.", confirmLabel: "Schedule Reallocation", successText: "Reallocation work order HUB-RA created — Aisle B to Aisle E, scheduled for the next two shifts." },
    },
  },
  {
    id: "logistics", label: "Inbound & Outbound", icon: Route,
    macro: { label: "Order-to-Dispatch Time", unit: " hrs", target: "≤ 4.0 hrs", targetValue: 4, status: "amber", goodWhen: "down", trend: genTrend(3.6, 4.4, 0.2, 71), link: { to: "crm", label: "SLA Compliance" } },
    breakdown: { label: "Facility", items: FACILITIES.map((f, i) => ({ name: f, trend: genTrend(3.4 + i * 0.1, 4.0 + i * 0.2, 0.2, 80 + i) })) },
    subKPIs: [
      { label: "Dock-to-Exit Time", unit: " hrs", target: "≤ 1.0 hr", targetValue: 1, status: "green", goodWhen: "down", trend: genTrend(0.9, 1.1, 0.1, 72) },
      { label: "Invoice-to-Truck-Release", unit: " min", target: "≤ 30 min", targetValue: 30, status: "amber", goodWhen: "down", trend: genTrend(28, 36, 2, 73) },
    ],
    supportKPIs: [
      { label: "Priority Order Handling Rate", unit: "%", target: "≥ 95%", targetValue: 95, status: "green", goodWhen: "up", trend: genTrend(93, 96, 1, 74) },
      { label: "Route Finalization Delay", unit: " min", target: "≤ 15 min", targetValue: 15, status: "amber", goodWhen: "down", trend: genTrend(12, 19, 1.5, 75) },
    ],
    derivedKPIs: [
      { label: "Cycle Time Degradation", unit: "%", status: "red", goodWhen: "down", trend: genTrend(2, 6.5, 0.5, 76) },
      { label: "Throughput Gain from Dispatch Automation", unit: "%", status: "green", goodWhen: "up", trend: genTrend(6, 11, 1, 77) },
      { label: "Variance by Shipment Size", unit: "%", status: "amber", goodWhen: "down", trend: genTrend(10, 14, 1, 78) },
    ],
    derivedDetailChart: {
      title: "Dispatch Cycle Time by Hour of Day (hrs)", type: "line", xKey: "hour", yKey: "cycle", targetValue: 4,
      data: [{ hour: "06:00", cycle: 3.2 }, { hour: "08:00", cycle: 3.5 }, { hour: "10:00", cycle: 3.8 }, { hour: "12:00", cycle: 4.2 }, { hour: "14:00", cycle: 4.9 }, { hour: "16:00", cycle: 5.4 }, { hour: "18:00", cycle: 5.1 }, { hour: "20:00", cycle: 4.0 }],
    },
    insight: {
      severity: "red", title: "Order-to-dispatch SLA (4 hrs) breached on 3 of the last 7 days",
      description: "Afternoon dispatch cycle times at Chakan FC2 exceed 5 hours between 14:00–18:00, correlating with dock congestion.",
      rootCause: "Picking delays in Zone C (see Process Optimization) push order completion past the 14:00 dock booking, forcing a re-queue behind the 16:00 wave and adding ~70 minutes per affected order.",
      expectedImpact: "Resolving the Zone C picking shortfall and adding one priority dock slot at 15:30 is projected to bring 90% of afternoon orders back under the 4-hour SLA within 2 shifts.",
      forecast: "If afternoon dock congestion continues unaddressed, ~40% of tomorrow's orders are forecast to breach the 4-hour SLA as well.",
      primaryLabel: "Escalate to Dispatch Team", action: { type: "escalate", title: "Escalate Outbound SLA Breach", context: "Notify the Chakan FC2 dispatch team of repeated SLA breaches between 14:00–18:00 and request a temporary priority dock slot at 15:30.", impact: "90% of afternoon orders projected to return under the 4-hour SLA within 2 shifts.", confirmLabel: "Send Escalation", successText: "Escalation HUB-ESC sent to Chakan FC2 Dispatch Team — priority dock slot requested for 15:30." },
    },
  },
  {
    id: "resource", label: "Resource Management", icon: Users,
    macro: { label: "Picks per Hour per Person", unit: "", target: "≥ 22", targetValue: 22, status: "amber", goodWhen: "up", trend: genTrend(24, 21, 1, 91) },
    breakdown: { label: "Facility", items: FACILITIES.map((f, i) => ({ name: f, trend: genTrend(23 + i * 0.5, 20 + i * 0.5, 1, 100 + i) })) },
    subKPIs: [
      { label: "Pallets Handled / Shift / Operator", unit: "", target: "≥ 38", targetValue: 38, status: "green", goodWhen: "up", trend: genTrend(35, 39, 1, 92) },
      { label: "Orders Packed per Person", unit: "", target: "≥ 45", targetValue: 45, status: "amber", goodWhen: "up", trend: genTrend(48, 43, 1.5, 93) },
    ],
    supportKPIs: [
      { label: "Labor-to-Volume Ratio", unit: "", target: "≤ 1.00", targetValue: 1, status: "green", goodWhen: "down", trend: genTrend(0.92, 0.97, 0.02, 94) },
      { label: "Task Idle Time", unit: "%", target: "≤ 10%", targetValue: 10, status: "red", goodWhen: "down", trend: genTrend(9, 14, 1, 95), link: { to: "process", label: "Avg Picks per Hour" } },
    ],
    derivedKPIs: [
      { label: "Labor Output Variance by Shift", unit: "%", status: "amber", goodWhen: "down", trend: genTrend(8, 12.4, 1, 96) },
      { label: "Day vs Night Efficiency Delta", unit: "%", status: "red", goodWhen: "up", trend: genTrend(-10, -18, 1.5, 97) },
      { label: "ROI per Shift Block", unit: " ₹", status: "green", goodWhen: "up", trend: genTrend(7600, 8400, 200, 98) },
    ],
    derivedDetailChart: {
      title: "Productivity — Day vs Night Shift (picks/hr)", type: "compare-bar", xKey: "hour",
      series: [{ key: "day", label: "Day Shift", color: "#0ea5e9" }, { key: "night", label: "Night Shift", color: "#94a3b8" }],
      data: [
        { hour: "H1", day: 24, night: 19 }, { hour: "H2", day: 25, night: 20 }, { hour: "H3", day: 23, night: 18 }, { hour: "H4", day: 24, night: 17 },
        { hour: "H5", day: 22, night: 18 }, { hour: "H6", day: 23, night: 19 }, { hour: "H7", day: 21, night: 17 }, { hour: "H8", day: 22, night: 18 },
      ],
    },
    insight: {
      severity: "red", title: "Night shift productivity is 18% below day shift at Chakan FC2",
      description: "Task idle time on the night shift has risen to 14%, above the 10% target.",
      rootCause: "Night shift headcount has not been adjusted despite a 12% volume increase, leaving 2 zones under-resourced and increasing cross-zone walking (idle) time.",
      expectedImpact: "Adding 1 operator per zone for the night shift (3 total) is projected to cut idle time to ~9% and close roughly two-thirds of the day/night productivity gap within one week.",
      forecast: "At the current gap, the night shift is forecast to fall 1.2 days behind the weekly throughput target by Friday.",
      primaryLabel: "Review Staffing Mix", action: { type: "reallocate", title: "Adjust Night Shift Staffing — Chakan FC2", context: "Add 1 additional operator to each of 3 understaffed night-shift zones at Chakan FC2.", impact: "Night shift idle time projected to fall to ~9%, closing roughly two-thirds of the day/night productivity gap within one week.", confirmLabel: "Approve Staffing Change", successText: "Staffing change request HUB-STF sent to Chakan FC2 HR — 3 additional night-shift operators requested." },
    },
  },
  {
    id: "erp", label: "ERP & Material Planning", icon: Database,
    macro: { label: "Data Hygiene Score (ERP-WMS-CRM)", unit: "", target: "≥ 95", targetValue: 95, status: "amber", goodWhen: "up", trend: genTrend(94, 91, 1, 111) },
    breakdown: { label: "Facility", items: FACILITIES.map((f, i) => ({ name: f, trend: genTrend(95 - i, 92 - i, 1, 120 + i) })) },
    subKPIs: [
      { label: "WMS-to-ERP Sync Success Rate", unit: "%", target: "≥ 99%", targetValue: 99, status: "amber", goodWhen: "up", trend: genTrend(98.5, 97.8, 0.3, 112) },
      { label: "SKU Duplication Rate", unit: "%", target: "≤ 2.0%", targetValue: 2, status: "amber", goodWhen: "down", trend: genTrend(2.1, 3.2, 0.2, 113), link: { to: "racking", label: "Slotting Accuracy Rate" } },
    ],
    supportKPIs: [
      { label: "Physical vs System Stock Variance", unit: "%", target: "≤ 1.0%", targetValue: 1, status: "amber", goodWhen: "down", trend: genTrend(0.8, 1.4, 0.1, 114) },
      { label: "Reconciliation Delay", unit: " hrs", target: "≤ 4 hrs", targetValue: 4, status: "red", goodWhen: "down", trend: genTrend(5, 8, 0.5, 115) },
    ],
    derivedKPIs: [
      { label: "Inventory Duplication Count", unit: "", status: "red", goodWhen: "down", trend: genTrend(140, 184, 8, 116) },
      { label: "MRP Run Success (batch-wise)", unit: "%", status: "green", goodWhen: "up", trend: genTrend(95, 96.2, 0.5, 117) },
      { label: "User Audit Trail Error", unit: "%", status: "green", goodWhen: "down", trend: genTrend(0.6, 0.3, 0.05, 118) },
    ],
    derivedDetailChart: {
      title: "Reconciliation Delay by Zone (hrs)", type: "bar", xKey: "zone", yKey: "delay", targetValue: 4,
      data: [{ zone: "Zone A", delay: 4.2 }, { zone: "Zone B", delay: 5.1 }, { zone: "Zone C", delay: 6.0 }, { zone: "Zone D", delay: 8.0 }],
    },
    insight: {
      severity: "red", title: "SKU duplication rate has crossed the 3% threshold",
      description: "Inventory duplication count has climbed to 184 records, pushing reconciliation delay to 8 hours in Zone D.",
      rootCause: "A bulk SKU import from the new FMCG promo catalogue was completed without de-duplication checks against existing master records, creating 44 new duplicate SKU codes.",
      expectedImpact: "An automated master-data cleanup job is projected to resolve ~85% of duplicates within 20 minutes, raising the Data Hygiene Score back toward 95 and reducing Zone D reconciliation delay to ~5 hours.",
      forecast: "At the current duplication growth rate, network-wide reconciliation delay is forecast to exceed 10 hours within 5 days.",
      primaryLabel: "Trigger Master-Data Cleanup", action: { type: "cleanup", title: "Master-Data Cleanup — ERP / WMS Sync", context: "Run the automated de-duplication job against the FMCG promo catalogue import (44 suspected duplicate SKU codes).", impact: "~85% of duplicates resolved within 20 minutes; Data Hygiene Score projected to recover toward 95.", confirmLabel: "Trigger Cleanup Job", successText: "Cleanup job HUB-MDC queued — estimated completion in 20 minutes, results will sync to ERP and WMS automatically." },
    },
  },
  {
    id: "crm", label: "CRM & Service Mgmt", icon: MessageSquare,
    macro: { label: "SLA Compliance (by Contract)", unit: "%", target: "≥ 97%", targetValue: 97, status: "amber", goodWhen: "up", trend: genTrend(98, 95.5, 0.5, 131) },
    breakdown: { label: "Client Account", items: ["Reliance Retail", "Flipkart Fulfilment", "Nestlé India", "D-Mart Logistics"].map((n, i) => ({ name: n, trend: genTrend(98 - i * 0.5, i === 0 ? 92 : 96 - i * 0.5, 0.5, 140 + i) })) },
    subKPIs: [
      { label: "Order Creation-to-Dispatch TAT", unit: " hrs", target: "≤ 6 hrs", targetValue: 6, status: "amber", goodWhen: "down", trend: genTrend(5.4, 6.6, 0.3, 132) },
      { label: "First-Time Resolution Rate", unit: "%", target: "≥ 90%", targetValue: 90, status: "green", goodWhen: "up", trend: genTrend(88, 91, 0.5, 133) },
    ],
    supportKPIs: [
      { label: "Escalation Ratio by Location", unit: "%", target: "≤ 5%", targetValue: 5, status: "amber", goodWhen: "down", trend: genTrend(4, 6.5, 0.5, 134) },
      { label: "Response Time to Queries", unit: " hrs", target: "≤ 2 hrs", targetValue: 2, status: "green", goodWhen: "down", trend: genTrend(2.4, 1.8, 0.2, 135) },
    ],
    derivedKPIs: [
      { label: "Repeat Complaints on Same Item", unit: "", status: "amber", goodWhen: "down", trend: genTrend(9, 14, 1, 136) },
      { label: "Returns Due to Warehouse Error", unit: "%", status: "red", goodWhen: "down", trend: genTrend(1.1, 1.8, 0.1, 137) },
      { label: "Client Retention Success Index", unit: "", status: "green", goodWhen: "up", trend: genTrend(89, 91, 0.5, 138) },
    ],
    derivedDetailChart: {
      title: "SLA Compliance by Client Account (%)", type: "bar", xKey: "client", yKey: "sla", targetValue: 97,
      data: [{ client: "Reliance Retail", sla: 92 }, { client: "Flipkart Fulfilment", sla: 96 }, { client: "Nestlé India", sla: 98 }, { client: "D-Mart Logistics", sla: 97 }],
    },
    insight: {
      severity: "red", title: "SLA compliance for Reliance Retail dropped to 92%, below the 97% contractual threshold",
      description: "Returns due to warehouse error for this account have risen to 1.8%.",
      rootCause: "Reliance Retail orders are concentrated in Zone C and the afternoon dispatch wave — both currently degraded (see Process Optimization and Inbound & Outbound). The account is bearing a disproportionate share of network-wide delays.",
      expectedImpact: "Resolving the Zone C picking shortfall and afternoon dispatch SLA breach is projected to lift Reliance Retail's compliance back above 96% within 2 weeks, avoiding an estimated ₹18.4L in at-risk quarterly revenue.",
      forecast: "If compliance stays below 95% for one more billing cycle, Reliance Retail's contract renewal risk score moves from Medium to High.",
      primaryLabel: "Flag for Account Review", action: { type: "escalate", title: "Flag Account for Review — Reliance Retail", context: "Notify the Key Account Manager that Reliance Retail SLA compliance (92%) has breached the 97% contractual threshold, with root cause linked to Zone C and afternoon dispatch delays.", impact: "Account flagged for quarterly business review; resolving upstream issues projected to restore compliance above 96% within 2 weeks, protecting ~₹18.4L at-risk revenue.", confirmLabel: "Flag Account", successText: "Account review HUB-ACC opened for Reliance Retail — Key Account Manager notified." },
    },
  },
];

const ROLES = [
  { id: "executive", label: "CEO", icon: Crown, depth: 1, home: "Strategic Command" },
  { id: "manager", label: "Manager", icon: Briefcase, depth: 2, home: "Operational Command" },
  { id: "supervisor", label: "Supervisor — Zone C, Picking", icon: Factory, depth: 3, home: "Ground Operations" },
];

/* Supervisor ground-level assignment — a real person in this role owns one aisle / bay / dept */
const supervisorAssignment = {
  facility: "Bhiwandi DC1",
  area: "Zone C — Picking Aisle",
  categoryId: "process",
  watchKPIs: [["macro"], ["subKPIs", 0]], // Avg Picks/Hour, Errors per 100 Picks
};

/* ---- Contextual hygiene / data-quality scorecards ---- */
const networkHygiene = {
  title: "Network Data Hygiene",
  items: [
    { label: "SKU Duplication Rate", icon: Database, ...hygiene.sku },
    { label: "WMS Sync Lag", icon: RefreshCw, ...hygiene.syncLag },
    { label: "Audit Trail Error", icon: Fingerprint, ...hygiene.auditError },
  ],
};
const HYGIENE_REFS = {
  process: { title: "Process Hygiene Scorecard", picks: [["subKPIs", 0], ["subKPIs", 1], ["supportKPIs", 0]] },
  equipment: { title: "Equipment Health Scorecard", picks: [["supportKPIs", 0], ["supportKPIs", 1], ["subKPIs", 1]] },
  racking: { title: "Racking Compliance Scorecard", picks: [["subKPIs", 0], ["supportKPIs", 0], ["supportKPIs", 1]] },
  logistics: { title: "Logistics SLA Scorecard", picks: [["supportKPIs", 0], ["subKPIs", 0], ["supportKPIs", 1]] },
  resource: { title: "Workforce Hygiene Scorecard", picks: [["supportKPIs", 1], ["supportKPIs", 0], ["subKPIs", 0]] },
  erp: { title: "ERP Data Hygiene Scorecard", picks: "network" },
  crm: { title: "Service Hygiene Scorecard", picks: [["subKPIs", 1], ["supportKPIs", 0], ["supportKPIs", 1]] },
};
function getHygieneContext(active) {
  const cat = kpiCategories.find((c) => c.id === active);
  if (!cat) return networkHygiene; // home, interlink, or unknown -> network-wide view
  const ref = HYGIENE_REFS[cat.id];
  if (ref.picks === "network") return { title: ref.title, items: networkHygiene.items };
  const items = ref.picks.map(([key, idx]) => {
    const kpi = cat[key][idx];
    return { label: kpi.label, icon: cat.icon, value: kpi.trend[kpi.trend.length - 1], unit: kpi.unit, target: kpi.target, status: kpi.status, trend: kpi.trend, goodWhen: kpi.goodWhen };
  });
  return { title: ref.title, items };
}


/* ---- Domino / interlinkage chains ---- */
const dominoChains = [
  {
    id: "risk", title: "Risk Cascade — Labor Idle Time → Customer Retention", impact: "bad",
    summary: "A rise in night-shift idle time is rippling through picking throughput, dispatch SLAs, and a top-3 client account.",
    financial: "₹18.4L at-risk quarterly revenue (Reliance Retail)",
    nodes: [
      { cluster: "resource", label: "Task Idle Time (Night Shift)", value: "14%", direction: "up", narrative: "Night-shift idle time climbs to 14% as 3 zones run understaffed against a 12% volume increase." },
      { cluster: "process", label: "Avg Picks per Hour", value: "116", direction: "down", narrative: "Network picking throughput falls to 116/hr — Zone C alone drops 27% during the afternoon wave." },
      { cluster: "logistics", label: "Order-to-Dispatch Time", value: "4.4 hrs", direction: "up", narrative: "Picking delays push orders past the 14:00 dock booking, lifting dispatch time to 4.4 hrs and breaching the 4-hr SLA." },
      { cluster: "crm", label: "SLA Compliance", value: "95.5%", direction: "down", narrative: "Network SLA compliance slips to 95.5%, below the 97% contractual threshold across multiple accounts." },
      { cluster: "crm", label: "Client Retention Index", value: "91", direction: "down", narrative: "Reliance Retail — the account most exposed to Zone C and afternoon dispatch — drops to 92% SLA, putting ₹18.4L in quarterly revenue at risk." },
    ],
  },
  {
    id: "opportunity", title: "Opportunity Cascade — Data Hygiene → Shift ROI", impact: "good",
    summary: "Cleaning up duplicate SKU master data improves slotting accuracy, cuts picking errors, and lifts shift-level ROI.",
    financial: "+₹2.1L / month projected ROI uplift",
    nodes: [
      { cluster: "erp", label: "SKU Duplication Rate", value: "1.8%", direction: "down", narrative: "Automated master-data cleanup resolves 85% of the 184 duplicate SKU records, bringing duplication down to 1.8%." },
      { cluster: "erp", label: "Inventory Duplication Count", value: "96", direction: "down", narrative: "Duplicate inventory records fall from 184 to 96, reducing reconciliation delay across all zones." },
      { cluster: "racking", label: "Slotting Accuracy Rate", value: "99.1%", direction: "up", narrative: "With clean master data, WMS slotting accuracy improves to 99.1%, eliminating mis-mapped bin assignments." },
      { cluster: "process", label: "Errors per 100 Picks", value: "1.2", direction: "down", narrative: "Picking errors fall from 2.3 to 1.2 per 100 picks as pickers retrieve from correctly-mapped bins." },
      { cluster: "resource", label: "ROI per Shift Block", value: "₹9,600", direction: "up", narrative: "Fewer errors and re-picks lift ROI per shift block from ₹8,400 to ₹9,600 — a projected +₹2.1L/month across the network." },
    ],
  },
];

/* ---- AI assistant ---- */
const AI_RESPONSES = [
  { match: ["diwali", "peak"], text: "Recommendation: Purchase 4 additional HUB Reach Trucks (Model RT-16i) to eliminate a projected 18% bottleneck in Aisle 7 based on historical throughput curves. Outright ownership lowers 5-year total cost of operation by ~22% vs. leasing, and units ship from HUB inventory within 3 weeks.",
    action: { type: "purchase", title: "Purchase HUB Reach Trucks — Aisle 7 Peak Mitigation", context: "Recommended outright purchase ahead of the Diwali peak window (Oct 18 – Nov 5)." } },
  { match: ["sla", "compliance", "retention"], text: "SLA compliance is declining because of a multi-step cascade: rising night-shift idle time → falling pick rate in Zone C → dispatch SLA breaches → Reliance Retail compliance at 92%. ₹18.4L in quarterly revenue is at risk.",
    navigate: "interlink" },
  { match: ["idle", "productivity", "zone c", "picker"], text: "Zone C throughput has dropped 27% since midday due to an under-skilled replacement picker. Reassigning 2 pickers from Zone A (currently above target) is projected to restore Zone C to ~121 picks/hr within one shift.",
    action: { type: "reallocate", title: "Reassign 2 Pickers — Zone A → Zone C", context: "Move 2 pickers from Zone A (134 picks/hr, surplus) to Zone C (87 picks/hr, understaffed) for the 14:00–18:00 window.", impact: "Zone C throughput projected to recover to ~121 picks/hr within one shift.", confirmLabel: "Approve Reassignment", successText: "Reassignment order sent to Shift Supervisor — 2 pickers moving from Zone A to Zone C for 14:00–18:00." } },
  { match: ["fl-042", "battery", "thermal", "forklift"], text: "FL-042 has run at ~99% utilization for 2 consecutive shifts with motor thermal load at 90°C and battery SoH at 58%. I recommend running the ROI engine to compare a new-unit purchase against a HUB Battery Swap Bay subscription.",
    action: { type: "roi" } },
  { match: ["duplicate", "sku", "hygiene", "master data"], text: "SKU duplication rate has crossed 3% (184 duplicate records), driven by an unvalidated bulk import. An automated master-data cleanup job is projected to resolve ~85% of duplicates within 20 minutes.",
    action: { type: "cleanup", title: "Master-Data Cleanup — ERP / WMS Sync", context: "Run the automated de-duplication job against the FMCG promo catalogue import (44 suspected duplicate SKU codes).", impact: "~85% of duplicates resolved within 20 minutes; Data Hygiene Score projected to recover toward 95.", confirmLabel: "Trigger Cleanup Job", successText: "Cleanup job HUB-MDC queued — estimated completion in 20 minutes." } },
];
function getAIResponse(q) {
  const lower = q.toLowerCase();
  for (const r of AI_RESPONSES) if (r.match.some((m) => lower.includes(m))) return r;
  return { text: "Analyzing live telemetry across 4 facilities — no critical anomalies outside the current alert queue. Try asking about peak-season planning, Zone C productivity, FL-042's battery health, SLA compliance, or SKU data hygiene." };
}

const ssoProviders = [{ name: "Azure AD", protocol: "OIDC" }, { name: "Okta Workforce", protocol: "SAML 2.0" }];

/* ================================================================== */
/* PRIMITIVES                                                           */
/* ================================================================== */

function StatusPill({ status, label }) {
  const c = RAG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-wider border ${c.border} ${c.soft} ${c.text}`}>
      <span className={`inline-block w-2 h-2 rounded-full ${c.bg}`} />
      {label || c.label}
    </span>
  );
}

function Panel({ children, className = "" }) {
  return <div className={`bg-white border border-slate-200 p-4 ${className}`}>{children}</div>;
}

function SectionHeader({ icon: Icon, title, subtitle, right }) {
  return (
    <div className="flex items-end justify-between border-b border-slate-200 pb-3 mb-4 gap-3 flex-wrap">
      <div>
        <div className="flex items-center gap-2"><Icon size={16} className="text-sky-600" /><h2 className="text-sm font-semibold text-slate-900 tracking-wide uppercase">{title}</h2></div>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

function mockHash(input) {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, "0") + Date.now().toString(16).slice(-6);
}

function trendColor(status) { return status === "green" ? "#10b981" : status === "amber" ? "#f59e0b" : "#ef4444"; }
function withWeeks(trend) { return trend.map((v, i) => ({ week: WEEKS[i], v })); }

/* Direction marker — bold value + colored up/down arrow */
function DeltaMarker({ kpi, size = "lg" }) {
  const latest = kpi.trend[kpi.trend.length - 1];
  const prev = kpi.trend[kpi.trend.length - 2];
  const diff = Math.round((latest - prev) * 100) / 100;
  const dir = diff > 0 ? "up" : diff < 0 ? "down" : "flat";
  const good = dir === "flat" ? null : dir === kpi.goodWhen;
  const color = dir === "flat" ? "text-slate-500" : good ? "text-emerald-600" : "text-red-600";
  const Icon = dir === "up" ? ArrowUp : dir === "down" ? ArrowDown : MinusIcon;
  const pct = prev ? Math.abs((diff / prev) * 100) : 0;
  const valueClass = size === "lg" ? "text-3xl" : "text-xl";
  return (
    <div className="flex items-baseline gap-2">
      <span className={`${valueClass} font-bold text-slate-900 tabular-nums`}>{latest}{kpi.unit}</span>
      <span className={`flex items-center gap-0.5 text-xs font-semibold ${color}`}><Icon size={13} /> {pct.toFixed(1)}%</span>
    </div>
  );
}

function HistoricChart({ trend, targetValue, color, height = 90, showAxis = false }) {
  const { weeks } = React.useContext(FilterContext);
  const data = sliceWeeks(trend, weeks);
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 6, left: showAxis ? 0 : -20, bottom: 0 }}>
          {showAxis && <CartesianGrid stroke="#e2e8f0" vertical={false} />}
          {showAxis && <XAxis dataKey="week" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />}
          {showAxis && <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} width={36} />}
          {showAxis && <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", fontSize: 11 }} />}
          {targetValue != null && <ReferenceLine y={targetValue} stroke="#cbd5e1" strokeDasharray="4 2" />}
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/* Clickable KPI tile — bold value, direction marker, chart, drill affordance */
function KPITile({ kpi, onClick, onLinkClick, height = 80 }) {
  return (
    <button onClick={onClick} className="text-left w-full border border-slate-200 bg-white p-3 relative hover:border-sky-300 hover:shadow-sm transition-all group">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-200 group-hover:bg-sky-400" />
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs text-slate-500 font-medium leading-tight pr-1">{kpi.label}</div>
        <StatusPill status={kpi.status} />
      </div>
      <div className="mt-1.5"><DeltaMarker kpi={kpi} size="md" /></div>
      {kpi.target && <div className="text-[11px] text-slate-500 font-mono mt-0.5">Target {kpi.target}</div>}
      <div className="mt-2"><HistoricChart trend={kpi.trend} targetValue={kpi.targetValue} color={trendColor(kpi.status)} height={height} /></div>
      <div className="flex items-center justify-between mt-1.5 gap-2 flex-wrap">
        <span className="text-[10px] text-sky-600 flex items-center gap-1 shrink-0"><Layers size={10} aria-hidden="true" /> Drill down</span>
        {kpi.link && (
          <span role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); onLinkClick && onLinkClick(); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); onLinkClick && onLinkClick(); } }} className="text-[10px] text-violet-600 flex items-center gap-1 hover:underline">
            <Link2 size={10} aria-hidden="true" /> Linked to {kpi.link.label}
          </span>
        )}
      </div>
    </button>
  );
}

/* ================================================================== */
/* KPI DRILL-DOWN MODAL — 3 levels: Network / Facility / Granular        */
/* ================================================================== */

function deriveFacilityBreakdown(kpi) {
  const seed = hashSeed(kpi.label);
  return FACILITIES.map((f, i) => {
    const offset = ((seed + i * 37) % 21 - 10) / 100; // -10%..+10%
    const trend = kpi.trend.map((v) => Math.round(v * (1 + offset) * 100) / 100);
    return { name: f, trend };
  });
}
function deriveGranularDetail(kpi, categoryLabel) {
  const seed = hashSeed(kpi.label + categoryLabel);
  const segments = ["Shift A · Zone 1", "Shift A · Zone 2", "Shift B · Zone 1", "Shift B · Zone 2", "Contractor Crew", "Night Operations"];
  const latest = kpi.trend[kpi.trend.length - 1];
  return segments.map((s, i) => {
    const offset = ((seed + i * 53) % 31 - 15) / 100;
    const value = Math.round(latest * (1 + offset) * 100) / 100;
    const dev = kpi.targetValue != null ? Math.abs(value - kpi.targetValue) / Math.max(kpi.targetValue, 1) : Math.abs(offset);
    const status = dev < 0.06 ? "green" : dev < 0.15 ? "amber" : "red";
    return { name: s, value, status };
  });
}

function KPIDrillModal({ kpi, categoryLabel, onClose }) {
  const [tab, setTab] = useState(1);
  const { facility, weeks } = React.useContext(FilterContext);
  const facilities = deriveFacilityBreakdown(kpi);
  const visibleFacilities = facility === "all" ? facilities : facilities.filter((f) => f.name === facility);
  const granular = deriveGranularDetail(kpi, categoryLabel);
  const sharedDomain = (() => {
    const all = [kpi.trend, ...facilities.map((f) => f.trend)].flat();
    const min = Math.min(...all), max = Math.max(...all);
    const pad = (max - min) * 0.1 || 1;
    return [Math.floor(min - pad), Math.ceil(max + pad)];
  })();

  return (
    <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 p-0 sm:p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="drill-modal-title" className="bg-white border border-slate-200 w-full h-full sm:h-auto sm:max-w-3xl sm:max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider font-mono">{categoryLabel}</div>
            <div id="drill-modal-title" className="text-base text-slate-900 font-semibold">{kpi.label}</div>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 focus-visible:outline-none p-1 -m-1 rounded" aria-label="Close dialog"><X size={18} /></button>
        </div>
        <div className="flex border-b border-slate-200">
          {[{ n: 1, label: "Network" }, { n: 2, label: "Facility Breakdown" }, { n: 3, label: "Granular Detail" }].map((t) => (
            <button key={t.n} onClick={() => setTab(t.n)} aria-current={tab === t.n ? "true" : undefined} className={`flex-1 px-2 sm:px-3 py-2.5 text-[11px] sm:text-xs font-medium border-b-2 ${tab === t.n ? "border-sky-500 text-sky-700 bg-sky-50" : "border-transparent text-slate-500 hover:bg-slate-50"}`}>
              <span className="hidden sm:inline">Level {t.n} · </span>{t.label}
            </button>
          ))}
        </div>

        <div className="p-4">
          {tab === 1 && (
            <div className="space-y-3">
              <div className="flex items-baseline gap-3"><DeltaMarker kpi={kpi} /><StatusPill status={kpi.status} />{kpi.target && <span className="text-xs text-slate-500 font-mono">Target {kpi.target}</span>}</div>
              <HistoricChart trend={kpi.trend} targetValue={kpi.targetValue} color={trendColor(kpi.status)} height={220} showAxis />
              <div className="text-[11px] text-slate-500">Network-wide aggregate across {FACILITIES.length} facilities, last {weeks} weeks.</div>
            </div>
          )}
          {tab === 2 && (
            <div className="space-y-3">
              <div className="text-xs text-slate-500">Same metric, same scale, broken down by facility — identify which sites are driving the network trend.{facility !== "all" && <span className="text-sky-600"> Filtered to {facility}.</span>}</div>
              <div className={`grid grid-cols-1 ${visibleFacilities.length > 1 ? "md:grid-cols-2" : ""} gap-3`}>
                {visibleFacilities.map((f) => (
                  <div key={f.name} className="border border-slate-200 p-2.5">
                    <div className="flex items-center justify-between mb-1"><span className="text-xs text-slate-700 font-medium">{f.name}</span><span className="font-mono text-sm font-semibold text-slate-900">{f.trend[11]}{kpi.unit}</span></div>
                    <div style={{ height: 80 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={sliceWeeks(f.trend, weeks)} margin={{ top: 4, right: 6, left: -20, bottom: 0 }}>
                          <YAxis domain={sharedDomain} hide />
                          {kpi.targetValue != null && <ReferenceLine y={kpi.targetValue} stroke="#cbd5e1" strokeDasharray="4 2" />}
                          <Line type="monotone" dataKey="v" stroke="#0ea5e9" strokeWidth={2} dot={false} isAnimationActive={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 3 && (
            <div className="space-y-3">
              <div className="text-xs text-slate-500">Granular shift / zone / crew level detail behind the latest network figure.</div>
              <div className="border border-slate-200">
                <div className="grid grid-cols-12 text-[11px] text-slate-500 font-mono uppercase tracking-wider px-3 py-2 border-b border-slate-200">
                  <div className="col-span-7">Segment</div><div className="col-span-3 text-right">Value</div><div className="col-span-2 text-right">Status</div>
                </div>
                {granular.map((g) => (
                  <div key={g.name} className="grid grid-cols-12 items-center text-xs px-3 py-2 border-b border-slate-100 last:border-0">
                    <div className="col-span-7 text-slate-700">{g.name}</div>
                    <div className="col-span-3 text-right font-mono text-slate-900 font-semibold">{g.value}{kpi.unit}</div>
                    <div className="col-span-2 flex justify-end"><StatusPill status={g.status} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* ACTIONABLE INSIGHT — summary card + detailed modal                   */
/* ================================================================== */

function InsightCard({ insight, onOpen }) {
  const c = RAG[insight.severity];
  return (
    <button onClick={onOpen} className={`w-full text-left border ${c.border} ${c.soft} p-4 flex items-center justify-between gap-4 hover:opacity-90 transition-opacity`}>
      <div className="flex items-start gap-3 min-w-0">
        <AlertTriangle size={18} className={`${c.text} shrink-0 mt-0.5`} />
        <div className="min-w-0">
          <div className={`text-sm font-semibold ${c.text}`}>{insight.title}</div>
          <div className="text-xs text-slate-500 mt-0.5 truncate">{insight.description}</div>
          {insight.forecast && <div className="text-[11px] text-violet-600 mt-1 flex items-start gap-1"><Gauge size={11} className="shrink-0 mt-0.5" /> <span className="truncate">{insight.forecast}</span></div>}
        </div>
      </div>
      <span className="text-xs text-sky-600 font-medium shrink-0 flex items-center gap-1">View Details <ChevronRight size={14} /></span>
    </button>
  );
}

function InsightDetailModal({ insight, category, onClose, onAction }) {
  const c = RAG[insight.severity];
  return (
    <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 p-0 sm:p-4">
    <div className="bg-white border border-slate-200 w-full h-full sm:h-auto sm:max-w-2xl sm:max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="insight-modal-title">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div className="flex items-center gap-2"><AlertTriangle size={18} className={c.text} aria-hidden="true" /><div id="insight-modal-title" className="text-base text-slate-900 font-semibold">{insight.title}</div></div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 focus-visible:outline-none p-1 -m-1 rounded" aria-label="Close dialog"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono mb-1">Context</div>
            <div className="text-sm text-slate-700">{insight.description}</div>
          </div>
          {insight.rootCause && (
            <div>
              <div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono mb-1">Root Cause</div>
              <div className="text-sm text-slate-700">{insight.rootCause}</div>
            </div>
          )}
          {category && (
            <div>
              <div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono mb-2">Affected KPI</div>
              <div className="border border-slate-200 p-3">
                <div className="flex items-center justify-between mb-1"><span className="text-xs text-slate-600 font-medium">{category.macro.label}</span><DeltaMarker kpi={category.macro} size="md" /></div>
                <HistoricChart trend={category.macro.trend} targetValue={category.macro.targetValue} color={trendColor(category.macro.status)} height={70} />
              </div>
            </div>
          )}
          {insight.expectedImpact && (
            <div className="border border-emerald-200 bg-emerald-50 p-3">
              <div className="text-[11px] text-emerald-700 uppercase tracking-wider font-mono mb-1 flex items-center gap-1"><CheckCircle2 size={12} /> Expected Impact of Recommended Action</div>
              <div className="text-sm text-emerald-800">{insight.expectedImpact}</div>
            </div>
          )}
          {insight.forecast && (
            <div className="border border-violet-200 bg-violet-50 p-3">
              <div className="text-[11px] text-violet-700 uppercase tracking-wider font-mono mb-1 flex items-center gap-1"><Gauge size={12} /> Forecast if No Action Is Taken</div>
              <div className="text-sm text-violet-800">{insight.forecast}</div>
            </div>
          )}
        </div>
        <div className="p-4 border-t border-slate-200 flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-2 text-xs border border-slate-200 text-slate-600 hover:bg-slate-50">Dismiss</button>
          <button onClick={() => onAction(insight.action)} className={`px-3 py-2 text-xs border ${c.border} ${c.soft} ${c.text} hover:opacity-80 font-medium`}>{insight.primaryLabel}</button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* AI ACTION MODAL — generalized multi-step action flow                 */
/* ================================================================== */

function AIActionModal({ action, onClose, logAudit }) {
  const [stage, setStage] = useState("review");
  const [qty, setQty] = useState(4);

  if (action.type === "roi") {
    return (
      <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 p-0 sm:p-4">
        <div className="bg-white border border-slate-200 w-full h-full sm:h-auto sm:max-w-2xl sm:max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-label="AI ROI Engine — FL-042 Trade-off Analysis">
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <div><div className="text-sm text-slate-900 font-semibold">AI ROI Engine — FL-042 Trade-off Analysis</div><div className="text-xs text-slate-500 mt-0.5">Trigger: 2 consecutive shifts, critical thermal load (90°C)</div></div>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-700 focus-visible:outline-none p-1 -m-1 rounded" aria-label="Close dialog"><X size={18} /></button>
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="border border-slate-200 p-3"><div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono">Option A — New Unit CAPEX</div><div className="text-xl font-bold text-slate-900 mt-1">₹28,50,000</div><div className="text-xs text-slate-500 mt-1">New 3-tonne electric forklift, depreciated over 60 months.</div></div>
              <div className="border border-sky-200 bg-sky-50 p-3"><div className="text-[11px] text-sky-700 uppercase tracking-wider font-mono">Option B — HUB Battery Swap Bay (OPEX)</div><div className="text-xl font-bold text-slate-900 mt-1">₹42,000 / month</div><div className="text-xs text-slate-500 mt-1">Subscription-based swap bay access, zero capital outlay, 90-second swap cycle.</div></div>
            </div>
            {stage === "success" ? (
              <div className="border border-emerald-200 bg-emerald-50 p-3 flex items-start gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-800">Swap Bay enrolment confirmed for FL-042. Logged to the audit chain and a confirmation has been sent to the facility manager.</div>
              </div>
            ) : (
              <div className="border border-emerald-200 bg-emerald-50 p-3 flex items-start gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-800">Recommendation: OPEX Battery Swap Bay crosses even with CAPEX replacement at ~Month 68 — beyond the 60-month horizon. Switching FL-042 preserves ₹28.5L capital and removes the critical thermal-load risk immediately.</div>
              </div>
            )}
          </div>
          <div className="p-4 border-t border-slate-200 flex justify-end gap-2">
            <button onClick={onClose} className="px-3 py-2 text-xs border border-slate-200 text-slate-600 hover:bg-slate-50">{stage === "success" ? "Close" : "Dismiss"}</button>
            {stage !== "success" && <button onClick={() => { logAudit("Deployed HUB Battery Swap Bay — Unit FL-042"); setStage("success"); }} className="px-3 py-2 text-xs border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 font-medium">Deploy Swap Bay</button>}
          </div>
        </div>
      </div>
    );
  }

  if (action.type === "purchase") {
    const total = qty * equipment.unitPrice;
    const leaseTotal60 = qty * equipment.leaseMonthly * 60;
    return (
      <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 p-0 sm:p-4">
        <div className="bg-white border border-slate-200 w-full h-full sm:h-auto sm:max-w-lg sm:max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-label={action.title}>
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <div><div className="text-sm text-slate-900 font-semibold flex items-center gap-2"><ShoppingCart size={15} className="text-sky-600" /> {action.title}</div><div className="text-xs text-slate-500 mt-0.5">{action.context}</div></div>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-700 focus-visible:outline-none p-1 -m-1 rounded" aria-label="Close dialog"><X size={18} /></button>
          </div>
          {stage !== "success" ? (
            <div className="p-4 space-y-4">
              <div className="border border-sky-200 bg-sky-50 p-3">
                <div className="flex items-center justify-between">
                  <div><div className="text-sm text-slate-900 font-medium">{equipment.name}</div><div className="text-[11px] text-slate-500 mt-0.5 font-mono">Unit price ₹{equipment.unitPrice.toLocaleString()}</div></div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-7 h-7 border border-slate-200 text-slate-600 flex items-center justify-center hover:bg-slate-50"><Minus size={13} /></button>
                    <span className="w-8 text-center font-mono text-slate-900 font-semibold">{qty}</span>
                    <button onClick={() => setQty((q) => q + 1)} className="w-7 h-7 border border-slate-200 text-slate-600 flex items-center justify-center hover:bg-slate-50"><Plus size={13} /></button>
                  </div>
                </div>
              </div>
              <div className="border border-emerald-200 bg-emerald-50 p-3">
                <div className="flex items-center justify-between text-sm"><span className="text-emerald-700 font-medium">HUB Recommended — Outright Purchase</span><span className="font-bold text-slate-900">₹{total.toLocaleString()}</span></div>
                <div className="text-[11px] text-slate-500 mt-1">Asset capitalized on your books; no recurring rental cost. Includes 12-month HUB warranty &amp; AMC onboarding.</div>
              </div>
              <div className="border border-slate-200 p-3 text-xs flex items-center justify-between"><span className="text-slate-500">Alternative — 60-month lease (OPEX)</span><span className="font-mono text-slate-500">₹{leaseTotal60.toLocaleString()} total</span></div>
              <div className="text-[10px] text-slate-500 font-mono">Purchasing {qty} units saves ~₹{(leaseTotal60 - total).toLocaleString()} over 60 months vs. leasing.</div>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              <div className="border border-emerald-200 bg-emerald-50 p-3 flex items-start gap-2">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-sm text-emerald-800">Purchase order submitted for {qty} × {equipment.name}. A confirmation has been emailed automatically and logged to the audit chain.</div>
              </div>
              <div className="border border-slate-200">
                <div className="border-b border-slate-200 px-3 py-2 flex items-center gap-2 bg-slate-50"><Mail size={14} className="text-sky-600" /><div className="text-xs text-slate-700 font-medium">Automated Order Confirmation</div></div>
                <div className="p-3 text-xs space-y-1 font-mono text-slate-500">
                  <div><span className="text-slate-500">From:</span> orders@thehubsolutions.in</div>
                  <div><span className="text-slate-500">To:</span> procurement@clientco.in</div>
                  <div><span className="text-slate-500">Subject:</span> Purchase Order Confirmation — {qty} × HUB Reach Truck RT-16i</div>
                  <div className="border-t border-slate-200 mt-2 pt-2 text-slate-600 font-sans leading-relaxed">Your purchase order for {qty} HUB Reach Truck (RT-16i) units, total value ₹{total.toLocaleString()}, has been confirmed. Reference: HUB-PO-{mockHash("RT16i").slice(0, 6).toUpperCase()}.</div>
                </div>
              </div>
            </div>
          )}
          <div className="p-4 border-t border-slate-200 flex justify-end gap-2">
            <button onClick={onClose} className="px-3 py-2 text-xs border border-slate-200 text-slate-600 hover:bg-slate-50">{stage === "success" ? "Close" : "Cancel"}</button>
            {stage === "review" && <button onClick={() => { setStage("submitting"); setTimeout(() => { setStage("success"); logAudit(`Submitted Purchase Order — ${qty} x ${equipment.name}`); }, 1000); }} className="px-3 py-2 text-xs border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 font-medium">Submit Purchase Order</button>}
            {stage === "submitting" && <button disabled className="px-3 py-2 text-xs border border-sky-200 bg-sky-50 text-sky-700 flex items-center gap-2"><Loader2 size={13} className="animate-spin" /> Submitting…</button>}
          </div>
        </div>
      </div>
    );
  }

  // generic: reallocate / escalate / cleanup
  const icon = action.type === "cleanup" ? RefreshCw : action.type === "escalate" ? Send : Workflow;
  const Icon = icon;
  return (
    <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white border border-slate-200 w-full h-full sm:h-auto sm:max-w-lg sm:max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-label={action.title}>
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div className="flex items-center gap-2"><Icon size={16} className="text-sky-600" /><div className="text-sm text-slate-900 font-semibold">{action.title}</div></div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 focus-visible:outline-none p-1 -m-1 rounded" aria-label="Close dialog"><X size={18} /></button>
        </div>
        {stage !== "success" ? (
          <div className="p-4 space-y-3">
            <div><div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono mb-1">Action</div><div className="text-sm text-slate-700">{action.context}</div></div>
            {action.impact && <div className="border border-emerald-200 bg-emerald-50 p-3"><div className="text-[11px] text-emerald-700 uppercase tracking-wider font-mono mb-1">Expected Impact</div><div className="text-sm text-emerald-800">{action.impact}</div></div>}
          </div>
        ) : (
          <div className="p-4">
            <div className="border border-emerald-200 bg-emerald-50 p-3 flex items-start gap-2">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-800">{action.successText}</div>
            </div>
          </div>
        )}
        <div className="p-4 border-t border-slate-200 flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-2 text-xs border border-slate-200 text-slate-600 hover:bg-slate-50">{stage === "success" ? "Close" : "Cancel"}</button>
          {stage === "review" && <button onClick={() => { setStage("submitting"); setTimeout(() => { setStage("success"); logAudit(`${action.confirmLabel || "Action taken"} — ${action.title}`); }, 900); }} className="px-3 py-2 text-xs border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 font-medium">{action.confirmLabel || "Confirm"}</button>}
          {stage === "submitting" && <button disabled className="px-3 py-2 text-xs border border-sky-200 bg-sky-50 text-sky-700 flex items-center gap-2"><Loader2 size={13} className="animate-spin" /> Processing…</button>}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* DOMINO / INTERLINKAGE — visualizes cascading KPI effects              */
/* ================================================================== */

function DominoChainView({ chain, onOpenKPI }) {
  const [revealed, setRevealed] = useState(0);
  const playing = revealed > 0 && revealed < chain.nodes.length;
  const play = () => {
    setRevealed(1);
    let i = 1;
    const interval = setInterval(() => { i++; setRevealed(i); if (i >= chain.nodes.length) clearInterval(interval); }, 750);
  };
  const reset = () => setRevealed(0);
  const impactGood = chain.impact === "good";

  return (
    <Panel>
      <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
        <div>
          <div className="text-sm font-semibold text-slate-900">{chain.title}</div>
          <div className="text-xs text-slate-500 mt-0.5">{chain.summary}</div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={reset} className="px-2.5 py-1.5 text-xs border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center gap-1"><RotateCcw size={12} /> Reset</button>
          <button onClick={play} disabled={playing} className="px-2.5 py-1.5 text-xs border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 flex items-center gap-1 disabled:opacity-50"><Play size={12} /> Play Domino Effect</button>
        </div>
      </div>
      <div className="flex items-stretch gap-1 overflow-x-auto py-4">
        {chain.nodes.map((n, i) => {
          const fallen = i < revealed;
          const cat = kpiCategories.find((c) => c.id === n.cluster);
          const Icon = cat ? cat.icon : Activity;
          const DirIcon = n.direction === "up" ? ArrowUp : ArrowDown;
          const tileImpactColor = impactGood ? "border-emerald-300 bg-emerald-50" : "border-red-300 bg-red-50";
          return (
            <React.Fragment key={i}>
              <div
                onClick={() => cat && onOpenKPI(cat, [cat.macro, ...cat.subKPIs, ...cat.supportKPIs, ...cat.derivedKPIs].find((k) => k.label === n.label) || cat.macro)}
                className={`shrink-0 w-40 cursor-pointer border p-3 transition-all duration-500 ${fallen ? `${tileImpactColor} -rotate-3 translate-y-1` : "border-slate-200 bg-white"}`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 uppercase tracking-wider font-mono mb-1"><Icon size={11} /> {cat ? cat.label : n.cluster}</div>
                <div className="text-xs text-slate-700 font-medium leading-tight mb-1.5">{n.label}</div>
                <div className={`flex items-center gap-1 text-sm font-bold ${fallen ? (impactGood ? "text-emerald-700" : "text-red-700") : "text-slate-900"}`}>
                  {n.value} <DirIcon size={13} className={fallen ? (impactGood ? "text-emerald-600" : "text-red-600") : "text-slate-500"} />
                </div>
              </div>
              {i < chain.nodes.length - 1 && <div className="flex items-center"><ChevronRight size={16} className={i < revealed ? (impactGood ? "text-emerald-400" : "text-red-400") : "text-slate-300"} /></div>}
            </React.Fragment>
          );
        })}
      </div>
      <div className="space-y-1.5 min-h-[40px]">
        {chain.nodes.map((n, i) => i < revealed && (
          <div key={i} className={`text-xs flex items-start gap-2 ${impactGood ? "text-emerald-700" : "text-red-700"}`}>
            <span className="font-mono text-[10px] mt-0.5">{i + 1}.</span><span>{n.narrative}</span>
          </div>
        ))}
      </div>
      {revealed >= chain.nodes.length && (
        <div className={`mt-3 border p-3 flex items-center gap-2 ${impactGood ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-red-300 bg-red-50 text-red-800"}`}>
          {impactGood ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <div className="text-sm font-semibold">Net Effect: {chain.financial}</div>
        </div>
      )}
    </Panel>
  );
}

function InterlinkagePage({ onOpenKPI }) {
  return (
    <div className="space-y-6">
      <SectionHeader icon={Workflow} title="KPI Interlinkage — Domino Effects" subtitle="KPIs across clusters are connected. A change in one metric cascades through others — for better or worse. Press play to watch the chain react." />
      {dominoChains.map((chain) => <DominoChainView key={chain.id} chain={chain} onOpenKPI={onOpenKPI} />)}
    </div>
  );
}

/* ================================================================== */
/* DERIVED DETAIL CHART (for category Level 3)                          */
/* ================================================================== */

function DerivedDetailChart({ chart }) {
  if (chart.type === "bar") {
    return (
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart.data}>
            <CartesianGrid stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey={chart.xKey} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
            <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", fontSize: 11 }} />
            {chart.targetValue != null && <ReferenceLine y={chart.targetValue} stroke="#ef4444" strokeDasharray="4 2" />}
            <Bar dataKey={chart.yKey} fill="#0ea5e9" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }
  if (chart.type === "compare-bar") {
    return (
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart.data}>
            <CartesianGrid stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey={chart.xKey} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
            <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", fontSize: 11 }} />
            {chart.series.map((s) => <Bar key={s.key} dataKey={s.key} fill={s.color} />)}
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }
  if (chart.type === "compare") {
    return (
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chart.data}>
            <CartesianGrid stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey={chart.xKey} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
            <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", fontSize: 11 }} />
            {chart.series.map((s) => <Line key={s.key} type="monotone" dataKey={s.key} stroke={s.color} strokeWidth={2} dot={false} isAnimationActive={false} />)}
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chart.data}>
          <CartesianGrid stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey={chart.xKey} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
          <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", fontSize: 11 }} />
          {chart.targetValue != null && <ReferenceLine y={chart.targetValue} stroke="#ef4444" strokeDasharray="4 2" />}
          <Line type="monotone" dataKey={chart.yKey} stroke="#0ea5e9" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
function ChartLegend({ chart }) {
  if (!chart.series) return null;
  return (
    <div className="flex items-center gap-4 mt-2 text-[11px] font-mono text-slate-500">
      {chart.series.map((s) => <span key={s.key} className="flex items-center gap-1.5"><span className="w-3 h-1.5 inline-block" style={{ background: s.color }} /> {s.label}</span>)}
    </div>
  );
}

/* ================================================================== */
/* FUNNEL INDICATOR + LEVEL LABEL                                       */
/* ================================================================== */

function FunnelIndicator({ role }) {
  const depth = ROLES.find((r) => r.id === role).depth;
  const stages = [
    { n: 1, label: "Macro — Network (CEO)", sub: "Headline KPI, network-wide" },
    { n: 2, label: "Meso — Facility (Manager)", sub: "Per-facility breakdown + sub-KPIs" },
    { n: 3, label: "Micro — Aisle/Bay (Supervisor)", sub: "Support/derived KPIs, hourly detail, actions" },
  ];
  return (
    <div className="flex items-stretch gap-1.5">
      {stages.map((s) => {
        const active = s.n <= depth;
        const widthPct = 100 - (s.n - 1) * 16;
        return (
          <div key={s.n} className="flex-1 flex flex-col items-center">
            <div className={`h-8 flex items-center justify-center text-[11px] font-mono uppercase tracking-wider border ${active ? "border-sky-300 bg-sky-50 text-sky-700" : "border-slate-200 bg-slate-50 text-slate-500"}`} style={{ width: `${widthPct}%`, clipPath: "polygon(4% 0, 96% 0, 100% 100%, 0% 100%)" }}>
              {s.label}
            </div>
            <div className={`text-[10px] mt-1 text-center px-1 ${active ? "text-slate-500" : "text-slate-500"}`}>{s.sub}</div>
          </div>
        );
      })}
    </div>
  );
}
function LevelLabel({ n, title }) {
  const colors = ["text-sky-700 border-sky-300 bg-sky-50", "text-amber-700 border-amber-300 bg-amber-50", "text-emerald-700 border-emerald-300 bg-emerald-50"];
  return <div className={`inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider border ${colors[n - 1]} px-2 py-1 mb-3`}><ChevronDown size={12} /> Level {n} · {title}</div>;
}

/* ================================================================== */
/* KPI CATEGORY VIEW — funnel depth by role                             */
/* ================================================================== */

function KPICategoryView({ category, role, onOpenKPI, onOpenInsight }) {
  const depth = ROLES.find((r) => r.id === role).depth;
  const { facility } = React.useContext(FilterContext);
  const visibleBreakdownItems = facility === "all" ? category.breakdown.items : category.breakdown.items.filter((item) => item.name === facility);
  return (
    <div className="space-y-6">
      <SectionHeader icon={category.icon} title={category.label} subtitle={`KPI funnel — visible depth determined by role: ${ROLES.find((r) => r.id === role).label}`} />
      <FunnelIndicator role={role} />

      <div>
        <LevelLabel n={1} title="Macro — Network View" />
        <KPITile kpi={category.macro} onClick={() => onOpenKPI(category, category.macro)} onLinkClick={() => onOpenKPI(category, category.macro, "interlink")} height={120} />
      </div>

      {depth >= 2 && (
        <div className="space-y-6">
          <div>
            <LevelLabel n={2} title={`Meso — ${category.breakdown.label} Breakdown`} />
            <Panel>
              <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">{category.macro.label} — Small Multiples by {category.breakdown.label} <span className="text-slate-500">(identical scale)</span>{facility !== "all" && <span className="text-sky-600"> · Filtered to {facility}</span>}</div>
              <div className={`grid grid-cols-2 ${visibleBreakdownItems.length > 2 ? "md:grid-cols-4" : ""} gap-3`}>
                {visibleBreakdownItems.map((item) => (
                  <div key={item.name} className="border border-slate-200 p-2.5">
                    <div className="flex items-center justify-between mb-1"><span className="text-[11px] text-slate-600 font-medium truncate pr-1">{item.name}</span><span className="font-mono text-xs font-semibold text-slate-900">{item.trend[11]}{category.macro.unit}</span></div>
                    <HistoricChart trend={item.trend} targetValue={category.macro.targetValue} color="#0ea5e9" height={64} />
                  </div>
                ))}
              </div>
            </Panel>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Sub-KPIs</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {category.subKPIs.map((k) => <KPITile key={k.label} kpi={k} onClick={() => onOpenKPI(category, k)} onLinkClick={k.link ? () => onOpenKPI(category, k, "interlink") : undefined} />)}
            </div>
          </div>
        </div>
      )}

      {depth >= 3 && (
        <div className="space-y-6">
          <LevelLabel n={3} title="Micro — Shift, Asset & Derived Detail" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {category.supportKPIs.map((k) => <KPITile key={k.label} kpi={k} onClick={() => onOpenKPI(category, k)} onLinkClick={k.link ? () => onOpenKPI(category, k, "interlink") : undefined} />)}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {category.derivedKPIs.map((k) => <KPITile key={k.label} kpi={k} onClick={() => onOpenKPI(category, k)} onLinkClick={k.link ? () => onOpenKPI(category, k, "interlink") : undefined} />)}
          </div>
          <Panel>
            <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">{category.derivedDetailChart.title}</div>
            <DerivedDetailChart chart={category.derivedDetailChart} />
            <ChartLegend chart={category.derivedDetailChart} />
          </Panel>
          <InsightCard insight={category.insight} onOpen={() => onOpenInsight(category)} />
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* ROLE-SPECIFIC HOME PAGES — information orchestration                 */
/* ================================================================== */

/* Pure-SVG primitives for the CEO widget grid — no chart library needed */

function computeDomain(values, extra) {
  let arr = values.filter((v) => v != null && !isNaN(v));
  if (extra != null) arr = arr.concat([extra]);
  if (arr.length === 0) return [0, 1];
  let min = Math.min(...arr), max = Math.max(...arr);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.1;
  return [min - pad, max + pad];
}

function GroupedBarChartSVG({ data, xKey, series, showAxis = false }) {
  const W = 300, H = 100;
  const padL = showAxis ? 22 : 1, padB = showAxis ? 14 : 1, padT = 4, padR = 2;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const allVals = data.flatMap((d) => series.map((s) => d[s.key]));
  const dom = computeDomain(allVals, null);
  const dom0 = [Math.min(0, dom[0]), dom[1]];
  const yOf = (v) => padT + innerH - ((v - dom0[0]) / (dom0[1] - dom0[0] || 1)) * innerH;
  const y0 = yOf(0);
  const groupW = innerW / data.length;
  const barW = groupW / (series.length + 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
      {showAxis && <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#cbd5e1" strokeWidth="0.5" />}
      {showAxis && data.map((d, i) => <text key={i} x={padL + i * groupW + groupW / 2} y={H - 1} fontSize="6" textAnchor="middle" fill="#94a3b8">{String(d[xKey]).slice(0, 9)}</text>)}
      {data.map((d, i) => series.map((s, si) => {
        const v = d[s.key];
        const yv = yOf(v);
        const xpos = padL + i * groupW + (si + 0.5) * barW;
        return <rect key={s.key + i} x={xpos - barW * 0.4} y={Math.min(yv, y0)} width={Math.max(0.5, barW * 0.8)} height={Math.max(0.5, Math.abs(y0 - yv))} fill={s.color} />;
      }))}
    </svg>
  );
}

function AreaChartSVG({ data, xKey = "week", series, showAxis = false, targetValue = null, domain = null }) {
  const W = 300, H = 100;
  const padL = showAxis ? 26 : 1, padB = showAxis ? 14 : 1, padT = 4, padR = 2;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const allVals = data.flatMap((d) => series.map((s) => d[s.key]));
  const dom = domain || computeDomain(allVals, targetValue);
  const x = (i) => padL + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v) => padT + innerH - ((v - dom[0]) / (dom[1] - dom[0] || 1)) * innerH;
  const s = series[0];
  const linePath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(2)} ${y(d[s.key]).toFixed(2)}`).join(" ");
  const areaPath = `${linePath} L ${x(data.length - 1).toFixed(2)} ${(padT + innerH).toFixed(2)} L ${x(0).toFixed(2)} ${(padT + innerH).toFixed(2)} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
      {showAxis && <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#cbd5e1" strokeWidth="0.5" />}
      {showAxis && <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#cbd5e1" strokeWidth="0.5" />}
      {showAxis && data.map((d, i) => (data.length <= 8 || i % 3 === 0) && <text key={i} x={x(i)} y={H - 1} fontSize="6" textAnchor="middle" fill="#94a3b8">{String(d[xKey])}</text>)}
      {targetValue != null && <line x1={padL} y1={y(targetValue)} x2={W - padR} y2={y(targetValue)} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 2" />}
      <path d={areaPath} fill={s.color} opacity="0.15" />
      <path d={linePath} fill="none" stroke={s.color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function DonutChartSVG({ data, centerLabel, centerSub }) {
  const size = 100, r = 38, cx = 50, cy = 50, sw = 14;
  const circumference = 2 * Math.PI * r;
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  let offset = 0;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full" aria-hidden="true">
      <g transform={`rotate(-90 ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e2e8f0" strokeWidth={sw} />
        {data.filter((d) => d.value > 0).map((d) => {
          const len = (d.value / total) * circumference;
          const seg = <circle key={d.label} cx={cx} cy={cy} r={r} fill="none" stroke={d.color} strokeWidth={sw} strokeDasharray={`${len} ${circumference - len}`} strokeDashoffset={-offset} />;
          offset += len;
          return seg;
        })}
      </g>
      <text x={cx} y={cy - 3} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">{centerLabel}</text>
      <text x={cx} y={cy + 11} textAnchor="middle" fontSize="7" fill="#64748b">{centerSub}</text>
    </svg>
  );
}

function HBarList({ data, max }) {
  const m = max || Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-2.5 w-full flex flex-col justify-center h-full">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-2 text-xs">
          <div className="w-24 sm:w-28 shrink-0 text-slate-600 truncate">{d.label}</div>
          <div className="flex-1 h-3 bg-slate-100">
            <div className="h-3" style={{ width: `${Math.min(100, (d.value / m) * 100)}%`, background: d.color }} />
          </div>
          <div className="w-12 shrink-0 text-right font-mono text-slate-700">{d.display != null ? d.display : d.value}</div>
        </div>
      ))}
    </div>
  );
}

/* Widget card — chart on the left, stacked big-number stats on the right, like a CEO scorecard tile */
function StrategicWidget({ icon: Icon, accentBorder, accentText, title, chart, stats, footer }) {
  return (
    <Panel className={`border-l-4 ${accentBorder}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold text-slate-900">{title}</div>
        <Icon size={16} className={accentText} aria-hidden="true" />
      </div>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 min-w-0" style={{ height: 120 }}>{chart}</div>
        <div className="sm:w-36 shrink-0 flex flex-col justify-center gap-2.5">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="text-lg font-bold text-slate-900 leading-tight">{s.value}</div>
              <div className="text-[11px] text-slate-500 leading-tight">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
      {footer}
    </Panel>
  );
}

function HomeExecutive({ onOpenKPI, onOpenCategory, onNavigate }) {
  const { facility, weeks } = React.useContext(FilterContext);
  const processCat = kpiCategories.find((c) => c.id === "process");
  const equipCat = kpiCategories.find((c) => c.id === "equipment");
  const rackingCat = kpiCategories.find((c) => c.id === "racking");
  const logisticsCat = kpiCategories.find((c) => c.id === "logistics");
  const resourceCat = kpiCategories.find((c) => c.id === "resource");
  const erpCat = kpiCategories.find((c) => c.id === "erp");
  const crmCat = kpiCategories.find((c) => c.id === "crm");

  const healthCounts = { green: 0, amber: 0, red: 0 };
  kpiCategories.forEach((c) => healthCounts[c.macro.status]++);

  const throughputItems = facility === "all" ? processCat.breakdown.items : processCat.breakdown.items.filter((f) => f.name === facility);
  const prevIdx = Math.max(0, 11 - weeks);
  const throughputData = throughputItems.map((f) => ({ facility: f.name.split(" ")[0], current: f.trend[11], previous: f.trend[prevIdx] }));

  const deviations = kpiCategories.map((c) => {
    const latest = c.macro.trend[11];
    const t = c.macro.targetValue;
    const dev = t != null ? (Math.abs(latest - t) / Math.max(Math.abs(t), 1)) * 100 : 0;
    return { label: c.label, value: Math.round(dev * 10) / 10, color: trendColor(c.macro.status) };
  }).sort((a, b) => b.value - a.value).slice(0, 4).map((d) => ({ ...d, display: `${d.value}%` }));

  const facilityScores = FACILITIES.filter((f) => facility === "all" || f === facility).map((f, i0) => {
    const i = FACILITIES.indexOf(f);
    const util = equipCat.breakdown.items[i].trend[11];
    const sla = crmCat.breakdown.items[i].trend[11];
    const score = Math.round((util + sla) / 2);
    return { label: f.split(" ")[0], value: score, display: score, color: score >= 85 ? "#10b981" : score >= 75 ? "#f59e0b" : "#ef4444" };
  }).sort((a, b) => b.value - a.value);

  return (
    <div className="space-y-6">
      <SectionHeader icon={Crown} title="Strategic Command" subtitle="CEO view — overall performance and success metrics at a glance, with one-click access to the priorities that need a decision." />

      <Panel>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">Overall Network Performance — 7 KPI Clusters</div>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-emerald-700 font-semibold"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> {healthCounts.green} On Target</span>
            <span className="flex items-center gap-1.5 text-amber-700 font-semibold"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> {healthCounts.amber} Watch</span>
            <span className="flex items-center gap-1.5 text-red-700 font-semibold"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> {healthCounts.red} Critical</span>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StrategicWidget
          icon={Activity} accentBorder="border-sky-500" accentText="text-sky-600"
          title="Throughput — Picking (This Week vs 6 Weeks Ago)"
          chart={<GroupedBarChartSVG data={throughputData} xKey="facility" series={[{ key: "current", color: "#0ea5e9" }, { key: "previous", color: "#cbd5e1" }]} showAxis />}
          stats={[
            { value: `${processCat.macro.trend[11]}`, label: "Avg Picks/Hr — Network" },
            { value: processCat.macro.target, label: "Target" },
            { value: `${processCat.subKPIs[0].trend[11]}`, label: "Errors per 100 Picks" },
          ]}
        />

        <StrategicWidget
          icon={Truck} accentBorder="border-amber-500" accentText="text-amber-600"
          title="Fleet &amp; Space Utilization — 12-Week Trend"
          chart={<AreaChartSVG data={sliceWeeks(equipCat.macro.trend, weeks)} series={[{ key: "v", color: "#f59e0b" }]} showAxis targetValue={equipCat.macro.targetValue} />}
          stats={[
            { value: `${equipCat.macro.trend[11]}%`, label: "Fleet Utilization" },
            { value: `${rackingCat.macro.trend[11]}%`, label: "Rack Space Utilization" },
            { value: `₹${equipCat.derivedKPIs[0].trend[11]}`, label: "ROI per Machine Hour" },
          ]}
        />

        <StrategicWidget
          icon={Gauge} accentBorder="border-violet-500" accentText="text-violet-600"
          title="Network Health — Cluster Status"
          chart={<DonutChartSVG data={[{ label: "On Target", value: healthCounts.green, color: "#10b981" }, { label: "Watch", value: healthCounts.amber, color: "#f59e0b" }, { label: "Critical", value: healthCounts.red, color: "#ef4444" }]} centerLabel={`${healthCounts.green}/7`} centerSub="On Target" />}
          stats={[
            { value: healthCounts.green, label: "Clusters On Target" },
            { value: healthCounts.amber, label: "Clusters to Watch" },
            { value: healthCounts.red, label: "Critical Clusters" },
          ]}
        />

        <StrategicWidget
          icon={AlertTriangle} accentBorder="border-red-500" accentText="text-red-600"
          title="Priority Watchlist — Largest Deviations from Target"
          chart={<HBarList data={deviations} />}
          stats={[
            { value: "₹18.4L", label: "Revenue at risk — Risk Cascade" },
            { value: "+₹2.1L", label: "Monthly upside — Opportunity Cascade" },
            { value: deviations[0].display, label: `Largest deviation — ${deviations[0].label}` },
          ]}
          footer={<button onClick={() => onNavigate("interlink")} className="mt-3 text-[11px] text-sky-600 flex items-center gap-1 hover:underline">View Full Cascades <ChevronRight size={12} /></button>}
        />

        <StrategicWidget
          icon={Route} accentBorder="border-rose-500" accentText="text-rose-600"
          title="Service &amp; Dispatch — SLA Compliance, 12-Week Trend"
          chart={<AreaChartSVG data={sliceWeeks(crmCat.macro.trend, weeks)} series={[{ key: "v", color: "#f43f5e" }]} showAxis targetValue={crmCat.macro.targetValue} />}
          stats={[
            { value: `${crmCat.macro.trend[11]}%`, label: "SLA Compliance" },
            { value: `${logisticsCat.macro.trend[11]} hrs`, label: "Order-to-Dispatch Time" },
            { value: `${crmCat.derivedKPIs[2].trend[11]}`, label: "Client Retention Index" },
          ]}
        />

        <StrategicWidget
          icon={Building2} accentBorder="border-emerald-500" accentText="text-emerald-600"
          title="Facility Scorecard — Composite Score (0–100)"
          chart={<HBarList data={facilityScores} max={100} />}
          stats={[
            { value: `${erpCat.macro.trend[11]}`, label: "Data Hygiene Score" },
            { value: `${resourceCat.supportKPIs[1].trend[11]}%`, label: "Task Idle Time" },
            { value: "4", label: "Active Facilities" },
          ]}
        />
      </div>
    </div>
  );
}

function HomeManager({ onOpenKPI, onOpenInsight, openROI }) {
  const { facility } = React.useContext(FilterContext);
  const facilityKPIs = [
    { cat: kpiCategories.find((c) => c.id === "equipment"), kpi: kpiCategories.find((c) => c.id === "equipment").macro },
    { cat: kpiCategories.find((c) => c.id === "racking"), kpi: kpiCategories.find((c) => c.id === "racking").macro },
    { cat: kpiCategories.find((c) => c.id === "logistics"), kpi: kpiCategories.find((c) => c.id === "logistics").macro },
    { cat: kpiCategories.find((c) => c.id === "resource"), kpi: kpiCategories.find((c) => c.id === "resource").macro },
  ];
  const facilityCompare = FACILITIES.filter((f) => facility === "all" || f === facility).map((f) => {
    const i = FACILITIES.indexOf(f);
    return {
      facility: f.split(" ")[0],
      utilization: kpiCategories.find((c) => c.id === "equipment").breakdown.items[i].trend[11],
      sla: kpiCategories.find((c) => c.id === "crm").breakdown.items[i].trend[11],
    };
  });
  const groundTeams = [
    { area: "Zone C — Picking Aisle", role: "Supervisor", cat: kpiCategories.find((c) => c.id === "process"), kpi: kpiCategories.find((c) => c.id === "process").macro },
    { area: "FL-042 — Equipment Bay", role: "Supervisor", cat: kpiCategories.find((c) => c.id === "equipment"), kpi: kpiCategories.find((c) => c.id === "equipment").macro },
    { area: "Aisle B — Racking", role: "Supervisor", cat: kpiCategories.find((c) => c.id === "racking"), kpi: kpiCategories.find((c) => c.id === "racking").macro },
    { area: "Night Shift — Resourcing", role: "Supervisor", cat: kpiCategories.find((c) => c.id === "resource"), kpi: kpiCategories.find((c) => c.id === "resource").supportKPIs[1] },
  ];
  const allInsights = kpiCategories.map((c) => ({ category: c, insight: c.insight }));
  return (
    <div className="space-y-6">
      <SectionHeader icon={Briefcase} title="Operational Command — Bhiwandi DC1" subtitle="Manager view — oversees 4 ground-level supervisors/zones, facility-wide performance, and an action queue with forecasts for proactive decisions." />
      <div>
        <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Facility Performance</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {facilityKPIs.map(({ cat, kpi }) => <KPITile key={cat.id} kpi={kpi} onClick={() => onOpenKPI(cat, kpi)} height={56} />)}
        </div>
      </div>
      <Panel>
        <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Facility Comparison — Fleet Utilization vs SLA Compliance (%)</div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={facilityCompare}>
              <CartesianGrid stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="facility" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", fontSize: 11 }} />
              <Bar dataKey="utilization" name="Fleet Utilization %" fill="#0ea5e9" />
              <Bar dataKey="sla" name="SLA Compliance %" fill="#94a3b8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-4 mt-2 text-[11px] font-mono text-slate-500">
          <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 inline-block bg-sky-500" /> Fleet Utilization %</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-1.5 inline-block bg-slate-400" /> SLA Compliance %</span>
        </div>
      </Panel>
      <div>
        <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Ground Team Roster — Aisle / Bay / Shift Assignments</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {groundTeams.map((t) => (
            <button key={t.area} onClick={() => onOpenKPI(t.cat, t.kpi)} className="text-left border border-slate-200 bg-white p-3 hover:border-sky-300 hover:shadow-sm transition-all">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-mono mb-1">{t.role}</div>
              <div className="text-sm text-slate-900 font-semibold mb-1">{t.area}</div>
              <div className="flex items-center justify-between"><span className="text-xs text-slate-500">{t.kpi.label}</span><StatusPill status={t.kpi.status} /></div>
              <div className="mt-1.5"><DeltaMarker kpi={t.kpi} size="md" /></div>
            </button>
          ))}
        </div>
      </div>
      <Panel className="border-red-200 bg-red-50">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-red-700">FL-042 — critical thermal load after 2 consecutive shifts</div>
              <div className="text-xs text-slate-600 mt-0.5">Battery SoH 58%, motor thermal load 90°C. Utilization has held near 99% for 16 hours straight.</div>
            </div>
          </div>
          <button onClick={openROI} className="shrink-0 px-3 py-2 border border-red-200 bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100">Run ROI Analysis</button>
        </div>
      </Panel>
      <div>
        <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Action Queue — Insights &amp; Forecasts Across All Zones</div>
        <div className="space-y-2">
          {allInsights.map(({ category, insight }) => <InsightCard key={category.id} insight={insight} onOpen={() => onOpenInsight(category)} />)}
        </div>
      </div>
    </div>
  );
}

function HomeSupervisor({ onOpenKPI, onOpenInsight }) {
  const cat = kpiCategories.find((c) => c.id === supervisorAssignment.categoryId);
  const myKPIs = [
    { kpi: cat.macro, label: "Your Zone Throughput" },
    { kpi: cat.subKPIs[0], label: "Your Zone Quality" },
  ];
  const relatedIdle = kpiCategories.find((c) => c.id === "resource").supportKPIs[1];
  return (
    <div className="space-y-6">
      <SectionHeader icon={Factory} title={`Ground Operations — ${supervisorAssignment.area}`} subtitle={`Supervisor view — ${supervisorAssignment.facility}. Real-time metrics, shift detail, and the one action that matters most for your area right now.`} />
      <div>
        <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Your Zone — Current Shift</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {myKPIs.map(({ kpi, label }) => (
            <div key={kpi.label}>
              <div className="text-[11px] text-slate-500 mb-1">{label}</div>
              <KPITile kpi={kpi} onClick={() => onOpenKPI(cat, kpi)} height={70} />
            </div>
          ))}
          <div>
            <div className="text-[11px] text-slate-500 mb-1">Staffing — Task Idle Time</div>
            <KPITile kpi={relatedIdle} onClick={() => onOpenKPI(kpiCategories.find((c) => c.id === "resource"), relatedIdle)} height={70} />
          </div>
        </div>
      </div>
      <Panel>
        <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">{cat.derivedDetailChart.title}</div>
        <DerivedDetailChart chart={cat.derivedDetailChart} />
        <ChartLegend chart={cat.derivedDetailChart} />
      </Panel>
      <div>
        <div className="text-xs text-slate-500 mb-3 font-medium uppercase tracking-wider">Your Action Item</div>
        <InsightCard insight={cat.insight} onOpen={() => onOpenInsight(cat)} />
      </div>
    </div>
  );
}

/* ================================================================== */
/* LOGIN                                                                */
/* ================================================================== */

function LoginPage({ onLogin }) {
  const [stage, setStage] = useState("idle");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  React.useEffect(() => { if (stage === "authing") { const t = setTimeout(() => onLogin(), 900); return () => clearTimeout(t); } }, [stage]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-6 justify-center">
          <div className="w-10 h-10 border border-sky-200 bg-sky-50 flex items-center justify-center"><Layers size={20} className="text-sky-600" /></div>
          <div><div className="text-slate-900 font-semibold text-lg tracking-wide">THE HUB</div><div className="text-slate-500 text-[11px] uppercase tracking-widest">KPI Command Center</div></div>
        </div>
        <Panel className="space-y-4">
          {stage !== "otp-phone" && stage !== "otp-code" && (
            <>
              <div className="text-center mb-2"><div className="text-slate-900 text-sm font-medium">Sign in to your workspace</div><div className="text-slate-500 text-xs mt-1">Federated identity — OIDC / SAML 2.0</div></div>
              {stage === "authing" ? (
                <div className="flex items-center justify-center gap-2 py-6 text-slate-600 text-sm"><Loader2 size={16} className="animate-spin text-sky-600" /> Authenticating via Identity Provider…</div>
              ) : (
                <div className="space-y-2">
                  {ssoProviders.map((p) => (
                    <button key={p.name} onClick={() => setStage("authing")} className="w-full flex items-center justify-between px-3 py-2.5 border border-slate-200 bg-white text-slate-700 text-sm hover:border-sky-300 hover:bg-sky-50">
                      <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-sky-600" /> Continue with {p.name}</span>
                      <span className="text-[10px] font-mono uppercase text-slate-500">{p.protocol}</span>
                    </button>
                  ))}
                </div>
              )}
              {stage !== "authing" && (
                <>
                  <div className="flex items-center gap-2 py-1"><div className="h-px bg-slate-200 flex-1" /><span className="text-[11px] text-slate-500 uppercase tracking-wider">or</span><div className="h-px bg-slate-200 flex-1" /></div>
                  <button onClick={() => setStage("otp-phone")} className="w-full flex items-center justify-center gap-2 px-3 py-2.5 border border-slate-200 text-slate-600 text-sm hover:border-sky-300 hover:bg-sky-50"><Smartphone size={14} className="text-sky-600" /> Use mobile OOB OTP backup</button>
                </>
              )}
            </>
          )}
          {stage === "otp-phone" && (
            <div className="space-y-3">
              <div className="text-slate-900 text-sm font-medium">Out-of-band OTP backup</div>
              <p className="text-xs text-slate-500">Enter the registered mobile number linked to your HUB IAM profile.</p>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98xxxxxx10" className="w-full bg-white border border-slate-200 text-slate-900 text-sm px-3 py-2 font-mono focus:outline-none focus:border-sky-400" />
              <button onClick={() => setStage("otp-code")} className="w-full px-3 py-2.5 border border-sky-200 bg-sky-50 text-sky-700 text-sm hover:bg-sky-100">Send OTP</button>
              <button onClick={() => setStage("idle")} className="w-full text-xs text-slate-500 hover:text-slate-600">Back to SSO options</button>
            </div>
          )}
          {stage === "otp-code" && (
            <div className="space-y-3">
              <div className="text-slate-900 text-sm font-medium">Enter verification code</div>
              <p className="text-xs text-slate-500">A 6-digit OTP was sent to {phone || "your registered device"}.</p>
              <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="000000" maxLength={6} className="w-full bg-white border border-slate-200 text-slate-900 text-sm px-3 py-2 font-mono tracking-[0.5em] text-center focus:outline-none focus:border-sky-400" />
              <button onClick={onLogin} className="w-full px-3 py-2.5 border border-sky-200 bg-sky-50 text-sky-700 text-sm hover:bg-sky-100">Verify &amp; sign in</button>
            </div>
          )}
        </Panel>
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 mt-4"><Fingerprint size={12} /> Every authentication event is written to the SHA-256 audit chain</div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* TOP CHROME                                                           */
/* ================================================================== */

/* Global "slice and dice" filter bar — facility + time range, applies everywhere via FilterContext */
function FilterBar({ facility, setFacility, weeks, setWeeks }) {
  const active = facility !== "all" || weeks !== 12;
  return (
    <div className="border border-slate-200 bg-white px-3 sm:px-4 py-2 flex flex-wrap items-center gap-3" role="region" aria-label="Global filters">
      <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium uppercase tracking-wider"><Filter size={13} aria-hidden="true" /> Filters</span>
      <label className="flex items-center gap-1.5 text-xs">
        <span className="text-slate-500 hidden sm:inline">Facility</span>
        <select value={facility} onChange={(e) => setFacility(e.target.value)} className="border border-slate-200 bg-white text-slate-700 text-xs px-2 py-1 focus-visible:outline-none">
          <option value="all">All Facilities</option>
          {FACILITIES.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-1.5 text-xs">
        <span className="text-slate-500 hidden sm:inline">Time Range</span>
        <select value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className="border border-slate-200 bg-white text-slate-700 text-xs px-2 py-1 focus-visible:outline-none">
          <option value={12}>Last 12 Weeks</option>
          <option value={8}>Last 8 Weeks</option>
          <option value={4}>Last 4 Weeks</option>
        </select>
      </label>
      {active && (
        <button onClick={() => { setFacility("all"); setWeeks(12); }} className="text-xs text-sky-600 hover:underline">Reset</button>
      )}
      {facility !== "all" && <span className="text-[11px] text-violet-600 ml-auto hidden sm:inline">Facility breakdowns filtered to {facility}</span>}
    </div>
  );
}

/* Role switcher — fixed at top-right of the app, controls information depth & home page */
function RoleSwitcher({ role, setRole, onSwitch }) {
  return (
    <div className="flex items-center gap-1 border border-slate-200 bg-white p-1 shrink-0" role="group" aria-label="Switch role / information view">
      {ROLES.map((r) => {
        const Icon = r.icon;
        const isActive = role === r.id;
        return (
          <button key={r.id} onClick={() => { setRole(r.id); onSwitch && onSwitch(); }} aria-pressed={isActive} title={r.label} className={`flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium transition-colors ${isActive ? "bg-sky-50 text-sky-700" : "text-slate-500 hover:bg-slate-50"}`}>
            <Icon size={14} aria-hidden="true" />
            <span className="hidden md:inline">{r.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function HygieneHeader({ title, items }) {
  return (
    <div className="border border-slate-200 bg-white px-3 sm:px-4 py-2.5 flex items-center gap-4 sm:gap-6 overflow-x-auto" role="region" aria-label={title}>
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium uppercase tracking-wider shrink-0"><ShieldCheck size={14} className="text-sky-600" aria-hidden="true" /> {title}</div>
      {items.map((m, i) => {
        const Icon = m.icon;
        return (
          <React.Fragment key={m.label}>
            {i > 0 && <div className="h-8 w-px bg-slate-200 shrink-0" />}
            <div className="flex items-center gap-3 shrink-0">
              <div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1 whitespace-nowrap"><Icon size={10} aria-hidden="true" /> {m.label}</div>
                <div className="flex items-center gap-2"><DeltaMarker kpi={m} size="md" /><StatusPill status={m.status} />{m.target && <span className="text-[10px] text-slate-500 font-mono hidden md:inline">target {m.target}</span>}</div>
              </div>
              <div className="w-16 h-8 hidden sm:block"><HistoricChart trend={m.trend} color={trendColor(m.status)} height={32} /></div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}

function AIQueryBar({ onAsk, onAction, onNavigate }) {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState(null);
  const submit = () => { if (!query.trim()) return; setResponse({ q: query, ...getAIResponse(query) }); onAsk(query); };
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 border border-slate-200 bg-white px-3 py-2">
        <Sparkles size={15} className="text-sky-600 shrink-0" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder='Ask the HUB AI — e.g. "How can I optimize efficiency for the Diwali peak?"' className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none" />
        <button onClick={submit} className="px-3 py-1 text-xs border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 shrink-0">Ask</button>
      </div>
      {response && (
        <div className="border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs flex items-start gap-2">
          <Sparkles size={13} className="text-sky-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="text-slate-500 mb-0.5">"{response.q}"</div>
            <div className="text-sky-900">{response.text}</div>
            <div className="flex gap-2 mt-2 flex-wrap">
              {response.action && <button onClick={() => onAction(response.action)} className="flex items-center gap-1.5 px-2.5 py-1.5 border border-sky-200 bg-white text-sky-700 hover:bg-sky-100"><Sparkles size={12} /> {response.action.type === "purchase" ? "Place Purchase Order" : response.action.type === "roi" ? "Run ROI Analysis" : "Review & Take Action"}</button>}
              {response.navigate && <button onClick={() => onNavigate(response.navigate)} className="flex items-center gap-1.5 px-2.5 py-1.5 border border-sky-200 bg-white text-sky-700 hover:bg-sky-100"><Workflow size={12} /> View Interlinkage</button>}
            </div>
          </div>
          <button onClick={() => setResponse(null)} className="text-slate-500 hover:text-slate-600 shrink-0"><X size={13} /></button>
        </div>
      )}
    </div>
  );
}

function AuditTrailPanel({ log, onClose }) {
  return (
    <div className="fixed inset-0 bg-slate-900/30 z-50 flex justify-end">
      <div className="w-full max-w-md bg-white border-l border-slate-200 h-full overflow-y-auto" role="dialog" aria-modal="true" aria-label="Cryptographic audit trail">
        <div className="flex items-center justify-between p-4 border-b border-slate-200 sticky top-0 bg-white">
          <div className="flex items-center gap-2"><Fingerprint size={16} className="text-sky-600" /><div className="text-sm text-slate-900 font-semibold">Cryptographic Audit Trail</div></div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 focus-visible:outline-none p-1 -m-1 rounded" aria-label="Close dialog"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-2">
          {log.length === 0 && <div className="text-xs text-slate-500">No actions recorded yet this session.</div>}
          {log.map((e, i) => (
            <div key={i} className="border border-slate-200 p-2.5 text-xs">
              <div className="flex items-center justify-between"><span className="text-slate-700 font-medium">{e.action}</span><span className="text-slate-500 font-mono">{e.time}</span></div>
              <div className="text-slate-500 font-mono mt-1 flex items-center gap-1"><Fingerprint size={10} className="text-emerald-600" /> {e.hash}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* APP SHELL                                                            */
/* ================================================================== */

export default function HubKPICommandCenter() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [active, setActive] = useState("home");
  const [role, setRole] = useState("executive");
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditLog, setAuditLog] = useState([]);
  const [drillKPI, setDrillKPI] = useState(null); // { category, kpi }
  const [insightCategory, setInsightCategory] = useState(null);
  const [aiAction, setAiAction] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filterFacility, setFilterFacility] = useState("all");
  const [filterWeeks, setFilterWeeks] = useState(12);

  const logAudit = (action) => setAuditLog((log) => [{ action, time: new Date().toLocaleTimeString(), hash: mockHash(`${action}-${Date.now()}`) }, ...log]);

  // Escape closes whichever overlay is open (WCAG 2.1.2 / 2.4.3)
  React.useEffect(() => {
    const handler = (e) => {
      if (e.key !== "Escape") return;
      if (drillKPI) setDrillKPI(null);
      else if (insightCategory) setInsightCategory(null);
      else if (aiAction) setAiAction(null);
      else if (auditOpen) setAuditOpen(false);
      else if (sidebarOpen) setSidebarOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [drillKPI, insightCategory, aiAction, auditOpen, sidebarOpen]);

  if (!loggedIn) return <LoginPage onLogin={() => setLoggedIn(true)} />;

  const activeCategory = kpiCategories.find((c) => c.id === active);
  const hygiene2 = getHygieneContext(active);

  const openKPI = (category, kpi, navigateTo) => {
    if (navigateTo) { setActive(navigateTo); setSidebarOpen(false); return; }
    setDrillKPI({ category, kpi });
  };
  const openInsight = (category) => setInsightCategory(category);
  const handleInsightAction = (action) => { setInsightCategory(null); setAiAction(action); };
  const navTo = (id) => { setActive(id); setSidebarOpen(false); };

  const navItemClass = (isActive) => `w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors border-l-2 focus-visible:bg-sky-50 ${isActive ? "border-sky-500 bg-sky-50 text-sky-700" : "border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50"}`;

  return (
    <FilterContext.Provider value={{ facility: filterFacility, weeks: filterWeeks }}>
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex">
      <style>{`
        :focus-visible { outline: 2px solid #0284c7; outline-offset: 2px; border-radius: 2px; }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
      `}</style>

      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-sky-700 focus:text-white focus:px-3 focus:py-2 focus:text-sm">Skip to main content</a>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-slate-900/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}

      <aside id="main-nav" aria-label="Main navigation" className={`fixed lg:static inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white flex flex-col shrink-0 transform transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <div className="p-4 border-b border-slate-200 flex items-center gap-2">
          <div className="w-8 h-8 border border-sky-200 bg-sky-50 flex items-center justify-center shrink-0"><Layers size={16} className="text-sky-600" aria-hidden="true" /></div>
          <div className="min-w-0"><div className="text-sm font-semibold tracking-wide">THE HUB</div><div className="text-[10px] text-slate-500 uppercase tracking-widest">KPI Command Center</div></div>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-slate-500 hover:text-slate-700 p-1" aria-label="Close navigation menu"><X size={18} /></button>
        </div>
        <nav className="flex-1 py-2 overflow-y-auto" aria-label="KPI sections">
          <button onClick={() => navTo("home")} aria-current={active === "home" ? "page" : undefined} className={navItemClass(active === "home")}>
            <span className="flex items-center gap-2.5"><Home size={15} aria-hidden="true" /> Home — {ROLES.find((r) => r.id === role).home}</span>
            {active === "home" && <ChevronRight size={14} aria-hidden="true" />}
          </button>
          <button onClick={() => navTo("interlink")} aria-current={active === "interlink" ? "page" : undefined} className={navItemClass(active === "interlink")}>
            <span className="flex items-center gap-2.5"><Workflow size={15} aria-hidden="true" /> KPI Interlinkage</span>
            {active === "interlink" && <ChevronRight size={14} aria-hidden="true" />}
          </button>
          <div className="px-4 pt-3 pb-1 text-[10px] text-slate-500 uppercase tracking-widest">KPI Clusters</div>
          {kpiCategories.map((c) => {
            const Icon = c.icon;
            const isActive = active === c.id;
            return (
              <button key={c.id} onClick={() => navTo(c.id)} aria-current={isActive ? "page" : undefined} className={navItemClass(isActive)}>
                <span className="flex items-center gap-2.5"><Icon size={15} aria-hidden="true" /> {c.label}</span>
                {isActive && <ChevronRight size={14} aria-hidden="true" />}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-200 space-y-3">
          <button onClick={() => setAuditOpen(true)} className="w-full flex items-center justify-between text-xs text-slate-500 hover:text-slate-600">
            <span className="flex items-center gap-2"><Fingerprint size={14} aria-hidden="true" /> Audit Trail</span>
            {auditLog.length > 0 && <span className="bg-sky-500 text-white text-[9px] font-mono w-4 h-4 flex items-center justify-center rounded-full" aria-label={`${auditLog.length} entries`}>{auditLog.length}</span>}
          </button>
          <button onClick={() => setLoggedIn(false)} className="w-full flex items-center gap-2 text-xs text-slate-500 hover:text-slate-600"><LogOut size={14} aria-hidden="true" /> Sign out</button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
          <div className="px-3 sm:px-6 py-3 flex items-center gap-2">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden shrink-0 p-2 -ml-1 text-slate-600 hover:bg-slate-50 border border-slate-200" aria-label="Open navigation menu" aria-controls="main-nav" aria-expanded={sidebarOpen}><Menu size={18} /></button>
            <div className="flex-1 min-w-0"><AIQueryBar onAsk={(q) => logAudit(`AI Query — "${q}"`)} onAction={setAiAction} onNavigate={setActive} /></div>
            <RoleSwitcher role={role} setRole={setRole} onSwitch={() => navTo("home")} />
          </div>
          <div className="px-3 sm:px-6 pb-3"><FilterBar facility={filterFacility} setFacility={setFilterFacility} weeks={filterWeeks} setWeeks={setFilterWeeks} /></div>
          <div className="px-3 sm:px-6 pb-3"><HygieneHeader title={hygiene2.title} items={hygiene2.items} /></div>
        </header>
        <main id="main-content" className="flex-1 p-3 sm:p-6 overflow-y-auto" tabIndex={-1}>
          {active === "home" && role === "executive" && <HomeExecutive onOpenKPI={openKPI} onOpenCategory={navTo} onNavigate={navTo} />}
          {active === "home" && role === "manager" && <HomeManager onOpenKPI={openKPI} onOpenInsight={openInsight} openROI={() => setAiAction({ type: "roi" })} />}
          {active === "home" && role === "supervisor" && <HomeSupervisor onOpenKPI={openKPI} onOpenInsight={openInsight} />}
          {active === "interlink" && <InterlinkagePage onOpenKPI={openKPI} />}
          {activeCategory && <KPICategoryView category={activeCategory} role={role} onOpenKPI={openKPI} onOpenInsight={openInsight} />}
        </main>
      </div>

      {drillKPI && <KPIDrillModal kpi={drillKPI.kpi} categoryLabel={drillKPI.category.label} onClose={() => setDrillKPI(null)} />}
      {insightCategory && <InsightDetailModal insight={insightCategory.insight} category={insightCategory} onClose={() => setInsightCategory(null)} onAction={handleInsightAction} />}
      {aiAction && <AIActionModal action={aiAction} onClose={() => setAiAction(null)} logAudit={logAudit} />}
      {auditOpen && <AuditTrailPanel log={auditLog} onClose={() => setAuditOpen(false)} />}
    </div>
    </FilterContext.Provider>
  );
}
