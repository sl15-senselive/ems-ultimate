"use client";

import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    AlertCircle,
    Calculator,
    Zap,
    Settings,
    FileText,
    Mail,
    Shield,
    Wrench,
    Database,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
// NEW: Import the EmailQuotePopup component
import EmailQuotePopup from "@/components/email-quote-popup";
import { QuotePDFDocument } from "./quote-pdf-document";

interface PricingTier {
    name: string;
    minMeters: number;
    maxMeters: number;
    totalPrice: number;
    description: string;
}

interface InstallationTier {
    name: string;
    maxMeters: number;
    price: number;
    includes: string[];
}

interface ScadaSldTier {
    name: string;
    maxDevices: number;
    price: number;
    features: string[];
    recommended: boolean;
}

interface MailAlertTier {
    name: string;
    maxDevices: number;
    price: number;
    features: string[];
}

interface DataLoggingTier {
    name: string;
    interval: string;
    pricePerMeter: number;
    description: string;
    storageMonths: number;
}

interface SupportTier {
    name: string;
    price: number;
    features: string[];
    responseTime: string;
}

// NEW: Define the QuoteSummary interface for the popup's data
interface QuoteSummary {
    meters: number;
    platform: string;
    hw: string;
    sim: string;
    install: string;
    scada: string;
    sld: string;
    rt: string;
    five: string;
    reports: string;
    priority: string;
    discount: string;
    gst: string;
    total: string;
    monthly: string;
}

const pricingTiers: PricingTier[] = [
    {
        name: "Solo",
        minMeters: 1,
        maxMeters: 1,
        totalPrice: 2750,
        description: "Perfect for single critical equipment monitoring",
    },
    {
        name: "Mini-5",
        minMeters: 2,
        maxMeters: 5,
        totalPrice: 5500,
        description: "Ideal for small shops, clinics, or branch offices",
    },
    {
        name: "Shop-10",
        minMeters: 6,
        maxMeters: 10,
        totalPrice: 9500,
        description: "Great for medium shops, restaurants, or small factories",
    },
    {
        name: "Plant-25",
        minMeters: 11,
        maxMeters: 25,
        totalPrice: 18000,
        description: "Suitable for manufacturing plants or large facilities",
    },
    {
        name: "Campus-50",
        minMeters: 26,
        maxMeters: 50,
        totalPrice: 32000,
        description:
            "Enterprise solution for campuses, hospitals, or large industries",
    },
];

const installationTiers: InstallationTier[] = [
    {
        name: "Basic Setup",
        maxMeters: 5,
        price: 8000,
        includes: [
            "Site survey",
            "Basic installation",
            "Configuration",
            "1-day training",
        ],
    },
    {
        name: "Standard Setup",
        maxMeters: 20,
        price: 15000,
        includes: [
            "Detailed site survey",
            "Professional installation",
            "Network setup",
            "2-day training",
            "Documentation",
        ],
    },
    {
        name: "Premium Setup",
        maxMeters: 50,
        price: 25000,
        includes: [
            "Complete site analysis",
            "Expert installation",
            "Network optimization",
            "3-day training",
            "Complete documentation",
            "30-day support",
        ],
    },
];

const scadaSldTiers: ScadaSldTier[] = [
    {
        name: "Live SCADA Starter",
        maxDevices: 10,
        price: 2200,
        recommended: false,
        features: [
            "Real-time monitoring dashboard",
            "Basic SLD visualization",
            "Standard alarm system",
            "15-minute data logging",
            "Email notifications",
            "PDF reports",
            "Mobile responsive",
        ],
    },
    {
        name: "Live SCADA Professional",
        maxDevices: 25,
        price: 4800,
        recommended: true,
        features: [
            "Advanced HMI interface",
            "Custom SLD layouts",
            "Trend analysis & graphs",
            "Multi-user access control",
            "SMS + Email alerts",
            "Scheduled reports",
            "Mobile app access",
            "API integration ready",
        ],
    },
    {
        name: "Live SCADA Enterprise",
        maxDevices: 50,
        price: 8500,
        recommended: false,
        features: [
            "Full customization suite",
            "3D visualization",
            "Predictive analytics",
            "Advanced user management",
            "Multi-channel alerts",
            "Real-time SLD updates",
            "Cloud synchronization",
            "Priority technical support",
            "Custom integrations",
        ],
    },
];

const mailAlertTiers: MailAlertTier[] = [
    {
        name: "Basic Alerts",
        maxDevices: 15,
        price: 399,
        features: [
            "Email notifications",
            "Basic thresholds",
            "Daily summaries",
        ],
    },
    {
        name: "Smart Alerts",
        maxDevices: 30,
        price: 1200,
        features: [
            "Email + SMS",
            "Custom thresholds",
            "Real-time alerts",
            "Escalation rules",
        ],
    },
    {
        name: "Premium Alerts",
        maxDevices: 50,
        price: 2000,
        features: [
            "Multi-channel (Email/SMS/WhatsApp)",
            "AI-powered insights",
            "Predictive alerts",
            "Team management",
        ],
    },
];

const dataLoggingTiers: DataLoggingTier[] = [
    {
        name: "Standard Logging",
        interval: "15-minute",
        pricePerMeter: 0,
        description: "Default 15-minute intervals with 12-month storage",
        storageMonths: 12,
    },
    {
        name: "Enhanced Logging",
        interval: "10-minute",
        pricePerMeter: 35,
        description:
            "10-minute intervals with 18-month storage for better trend analysis",
        storageMonths: 18,
    },
    {
        name: "Premium Logging",
        interval: "5-minute",
        pricePerMeter: 65,
        description:
            "5-minute intervals with 24-month storage for detailed monitoring",
        storageMonths: 24,
    },
    {
        name: "Real-time Logging",
        interval: "2-minute",
        pricePerMeter: 110,
        description:
            "2-minute intervals with 36-month storage for critical applications",
        storageMonths: 36,
    },
    {
        name: "Ultra Real-time",
        interval: "1-minute",
        pricePerMeter: 160,
        description:
            "1-minute intervals with 48-month storage for maximum precision",
        storageMonths: 48,
    },
];

const supportTiers: SupportTier[] = [
    {
        name: "Standard Support",
        price: 0,
        responseTime: "48 hours",
        features: ["Email support", "Knowledge base access", "Community forum"],
    },
    {
        name: "Priority Support",
        price: 2999,
        responseTime: "4 hours",
        features: [
            "Phone + Email support",
            "Priority ticket handling",
            "Remote assistance",
            "Monthly health checks",
        ],
    },
    {
        name: "Premium Support",
        price: 4999,
        responseTime: "1 hour",
        features: [
            "24/7 phone support",
            "Dedicated support manager",
            "On-site visits (2/year)",
            "Proactive monitoring",
            "Custom training sessions",
        ],
    },
];

export function PremiumScadaCalculator() {
    const [meterCount, setMeterCount] = useState(5);
    const [gateways, setGateways] = useState(1);
    const [sims, setSims] = useState(1);
    const [selectedInstallation, setSelectedInstallation] =
        useState<InstallationTier | null>(installationTiers[0]);
    const [selectedScadaSld, setSelectedScadaSld] =
        useState<ScadaSldTier | null>(null);
    const [selectedMailAlert, setSelectedMailAlert] =
        useState<MailAlertTier | null>(null);
    const [selectedDataLogging, setSelectedDataLogging] =
        useState<DataLoggingTier>(dataLoggingTiers[0]);
    const [customLoggingMeters, setCustomLoggingMeters] = useState(0);
    const [selectedSupport, setSelectedSupport] = useState<SupportTier>(
        supportTiers[0]
    );
    const [scheduledReports, setScheduledReports] = useState(false);
    const [onSiteTraining, setOnSiteTraining] = useState(false);
    const [gatewayAmc, setGatewayAmc] = useState(false);
    const [erpIntegration, setErpIntegration] = useState(false);
    const [discount, setDiscount] = useState(0);
    const [includeGst, setIncludeGst] = useState(false);

    // NEW: State for popup visibility and its data
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [showEmailPopup, setShowEmailPopup] = useState(false);
    const [summaryForPopup, setSummaryForPopup] = useState<QuoteSummary>({
        meters: 0,
        platform: "—",
        hw: "—",
        sim: "—",
        install: "—",
        scada: "—",
        sld: "—",
        rt: "—",
        five: "—",
        reports: "—",
        priority: "—",
        discount: "—",
        gst: "—",
        total: "—",
        monthly: "—",
    });

    const getCurrentTier = (): PricingTier | null => {
        return (
            pricingTiers.find(
                (tier) =>
                    meterCount >= tier.minMeters && meterCount <= tier.maxMeters
            ) || null
        );
    };

    const calculateOptimalGateways = (): number => {
        if (meterCount <= 8) return 1;
        if (meterCount <= 16) return 2;
        if (meterCount <= 32) return 3;
        return Math.ceil(meterCount / 12);
    };

    const calculatePlatformCost = (): number => {
        const tier = getCurrentTier();
        if (!tier) return 0;
        return tier.totalPrice;
    };

    const calculateTotal = () => {
        const platformCost = calculatePlatformCost();
        const hardwareCost = gateways * 5800;
        const simCost = sims * 999;
        const installationCost = selectedInstallation?.price || 0;
        const scadaSldCost = selectedScadaSld?.price || 0;
        const mailAlertCost = selectedMailAlert?.price || 0;

        const dataLoggingCost =
            selectedDataLogging.pricePerMeter > 0
                ? (customLoggingMeters > 0 ? customLoggingMeters : meterCount) *
                  selectedDataLogging.pricePerMeter *
                  12
                : 0;

        const reportsCost = scheduledReports ? 299 * 12 : 0;
        const supportCost = selectedSupport.price * 12; // Annual cost per site
        const trainingCost = onSiteTraining ? 2500 : 0;
        const amcCost = gatewayAmc ? gateways * 799 : 0;
        const erpCost = erpIntegration ? 18000 : 0;

        const subtotal =
            platformCost +
            hardwareCost +
            simCost +
            installationCost +
            scadaSldCost +
            mailAlertCost +
            dataLoggingCost +
            reportsCost +
            supportCost +
            trainingCost +
            amcCost +
            erpCost;

        const discountAmount = (subtotal * discount) / 100;
        const afterDiscount = subtotal - discountAmount;
        const gstAmount = includeGst ? afterDiscount * 0.18 : 0;
        const total = afterDiscount + gstAmount;

        return {
            platformCost,
            hardwareCost,
            simCost,
            installationCost,
            scadaSldCost,
            mailAlertCost,
            dataLoggingCost,
            reportsCost,
            supportCost,
            trainingCost,
            amcCost,
            erpCost,
            subtotal,
            discountAmount,
            gstAmount,
            total,
        };
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(amount);
    };

    // NEW: Handler to prepare summary and show popup
    const prepareAndShowPopup = () => {
        const costs = calculateTotal();
        // Combine other add-ons for a single summary line item
        const otherAddonsCost =
            costs.trainingCost + costs.amcCost + costs.erpCost;
        const reportsAndAddonsTotal = costs.reportsCost + otherAddonsCost;

        const summary: QuoteSummary = {
            meters: meterCount,
            platform: formatCurrency(costs.platformCost),
            hw: formatCurrency(costs.hardwareCost),
            sim: formatCurrency(costs.simCost),
            install: formatCurrency(costs.installationCost),
            scada: formatCurrency(costs.scadaSldCost),
            sld: "—", // Integrated with SCADA
            rt: formatCurrency(costs.mailAlertCost),
            five: formatCurrency(costs.dataLoggingCost),
            reports: formatCurrency(reportsAndAddonsTotal), // Combined reports & other add-ons
            priority: formatCurrency(costs.supportCost),
            discount:
                costs.discountAmount > 0
                    ? `− ${formatCurrency(costs.discountAmount)}`
                    : "—",
            gst: costs.gstAmount > 0 ? formatCurrency(costs.gstAmount) : "—",
            total: formatCurrency(costs.total),
            monthly: `${formatCurrency(costs.total)} / year`,
        };

        setSummaryForPopup(summary);
        setShowEmailPopup(true);
    };

    // NEW: Handler for PDF download button
    const handleDownloadPdf = async () => {
        setIsGeneratingPdf(true);

        setTimeout(async () => {
            try {
                // Create an isolated iframe
                const iframe = document.createElement("iframe");
                iframe.style.position = "absolute";
                iframe.style.left = "-9999px";
                iframe.style.width = "794px";
                iframe.style.height = "1123px"; // A4 height
                document.body.appendChild(iframe);

                const iframeDoc =
                    iframe.contentDocument || iframe.contentWindow?.document;
                if (!iframeDoc) {
                    throw new Error("Could not access iframe document");
                }

                // Write basic HTML structure with no external styles
                iframeDoc.open();
                iframeDoc.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body { font-family: Arial, sans-serif; background: white; }
                    </style>
                </head>
                <body></body>
                </html>
            `);
                iframeDoc.close();

                // Get the PDF content from the hidden div
                const pdfContentElement =
                    document.getElementById("quote-pdf-content");
                if (!pdfContentElement) {
                    throw new Error("PDF content element not found!");
                }

                // Clone and append to iframe body
                const clonedContent = pdfContentElement.cloneNode(
                    true
                ) as HTMLElement;
                iframeDoc.body.appendChild(clonedContent);

                // Wait a bit for rendering
                await new Promise((resolve) => setTimeout(resolve, 100));

                // Capture the iframe body
                const canvas = await html2canvas(iframeDoc.body, {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: "#ffffff",
                });

                // Remove iframe
                document.body.removeChild(iframe);

                const imgData = canvas.toDataURL("image/png");
                const pdf = new jsPDF({
                    orientation: "portrait",
                    unit: "mm",
                    format: "a4",
                });

                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();
                const canvasAspectRatio = canvas.width / canvas.height;

                let finalWidth = pdfWidth;
                let finalHeight = finalWidth / canvasAspectRatio;

                if (finalHeight > pdfHeight) {
                    finalHeight = pdfHeight;
                    finalWidth = finalHeight * canvasAspectRatio;
                }

                const x = (pdfWidth - finalWidth) / 2;
                const y = (pdfHeight - finalHeight) / 2;

                pdf.addImage(imgData, "PNG", x, y, finalWidth, finalHeight);
                pdf.save(
                    `SenseLive_EMS_Quote_${new Date()
                        .toISOString()
                        .slice(0, 10)}.pdf`
                );
            } catch (error) {
                console.error("Error generating PDF:", error);
            } finally {
                setIsGeneratingPdf(false);
            }
        }, 100);
    };

    const costs = calculateTotal();
    const currentTier = getCurrentTier();
    const isEnterprise = meterCount > 50;
    const optimalGateways = calculateOptimalGateways();

    return (
        // Use a React Fragment to wrap the component and the popup
        <>
            <div className="container mx-auto p-6 max-w-7xl">
                {/* Header */}

                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="p-3 bg-emerald-100 rounded-full">
                            <Zap className="h-8 w-8 text-emerald-600" />
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                            SenseLive EMS Ultimate Platform
                        </h1>
                    </div>
                    <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                        Professional Live SCADA & SLD solutions for industrial
                        energy management. Engineered for reliability,
                        scalability, and precision monitoring with
                        enterprise-grade features.
                    </p>
                </div>

                {isEnterprise && (
                    <Alert className="mb-6 border-amber-200 bg-amber-50">
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                        <AlertDescription className="text-amber-800">
                            <strong>Enterprise Mode:</strong> For systems with
                            more than 50 meters, please contact our enterprise
                            team for custom pricing, advanced features, and
                            dedicated support.
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Configuration Panel */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Platform Configuration Card */}
                        <Card className="border-emerald-200">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calculator className="h-5 w-5 text-emerald-600" />
                                    Platform Configuration
                                </CardTitle>
                                <CardDescription>
                                    Configure your energy monitoring platform
                                    with optimized fixed package pricing
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="meters">
                                            Number of Meters
                                        </Label>
                                        <Input
                                            id="meters"
                                            type="number"
                                            min="1"
                                            max="100"
                                            value={meterCount}
                                            onChange={(e) =>
                                                setMeterCount(
                                                    parseInt(e.target.value)
                                                )
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>Current Package</Label>
                                        <div className="mt-1">
                                            {currentTier ? (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-sm bg-emerald-100 text-emerald-800"
                                                >
                                                    {currentTier.name} -{" "}
                                                    {formatCurrency(
                                                        currentTier.totalPrice
                                                    )}{" "}
                                                    total
                                                </Badge>
                                            ) : (
                                                <Badge variant="destructive">
                                                    Enterprise - Custom Quote
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {/* Enhanced Pricing Tiers Table */}
                                <div className="border rounded-lg overflow-hidden">
                                    <div className="bg-emerald-50 p-3 font-semibold text-sm text-emerald-800">
                                        Fixed Package Pricing
                                    </div>
                                    <div className="divide-y">
                                        {pricingTiers.map((tier) => (
                                            <div
                                                key={tier.name}
                                                className={`p-3 ${
                                                    currentTier?.name ===
                                                    tier.name
                                                        ? "bg-emerald-50"
                                                        : ""
                                                }`}
                                            >
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium">
                                                                {tier.name}
                                                            </span>
                                                            <span className="text-xs text-gray-500">
                                                                (
                                                                {tier.minMeters ===
                                                                tier.maxMeters
                                                                    ? `${tier.minMeters} meter`
                                                                    : `Up to ${tier.maxMeters} meters`}
                                                                )
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {tier.description}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="font-medium">
                                                            {formatCurrency(
                                                                tier.totalPrice
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            ₹
                                                            {Math.round(
                                                                tier.totalPrice /
                                                                    tier.maxMeters
                                                            )}
                                                            /meter avg
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Hardware Configuration Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Settings className="h-5 w-5 text-emerald-600" />
                                    Hardware & Infrastructure
                                </CardTitle>
                                <CardDescription>
                                    Professional hardware setup with optimal
                                    gateway configuration
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid md:grid-cols-3 gap-4">
                                    <div>
                                        <Label htmlFor="gateways">
                                            7400D Gateways
                                        </Label>
                                        <Input
                                            id="gateways"
                                            type="number"
                                            min="0"
                                            value={gateways}
                                            onChange={(e) =>
                                                setGateways(
                                                    Number.parseInt(
                                                        e.target.value
                                                    ) || 0
                                                )
                                            }
                                            className="mt-1"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            ₹5,800 each • Recommended:{" "}
                                            {optimalGateways} for {meterCount}{" "}
                                            meters
                                        </p>
                                    </div>
                                    <div>
                                        <Label htmlFor="sims">
                                            M2M SIM Cards
                                        </Label>
                                        <Input
                                            id="sims"
                                            type="number"
                                            min="0"
                                            value={sims}
                                            onChange={(e) =>
                                                setSims(
                                                    Number.parseInt(
                                                        e.target.value
                                                    ) || 0
                                                )
                                            }
                                            className="mt-1"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            ₹999 each (annual data plan)
                                        </p>
                                    </div>
                                    <div>
                                        <Label>Installation Package</Label>
                                        <Select
                                            value={
                                                selectedInstallation?.name ||
                                                "None"
                                            }
                                            onValueChange={(value: string) => {
                                                const tier =
                                                    installationTiers.find(
                                                        (t) => t.name === value
                                                    );
                                                setSelectedInstallation(
                                                    tier || null
                                                );
                                            }}
                                        >
                                            <SelectTrigger className="mt-1">
                                                <SelectValue placeholder="Select installation" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="None">
                                                    None
                                                </SelectItem>
                                                {installationTiers.map(
                                                    (tier) => (
                                                        <SelectItem
                                                            key={tier.name}
                                                            value={tier.name}
                                                        >
                                                            {tier.name} -{" "}
                                                            {formatCurrency(
                                                                tier.price
                                                            )}
                                                        </SelectItem>
                                                    )
                                                )}
                                            </SelectContent>
                                        </Select>
                                        {selectedInstallation && (
                                            <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                                                <strong>Includes:</strong>{" "}
                                                {selectedInstallation.includes.join(
                                                    ", "
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Live SCADA & SLD Configuration Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-emerald-600" />
                                    Live SCADA & SLD Solutions
                                </CardTitle>
                                <CardDescription>
                                    Unified real-time supervisory control with
                                    integrated single-line diagrams
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div>
                                    <Label className="text-base font-semibold">
                                        Live SCADA with Integrated SLD
                                    </Label>
                                    <p className="text-sm text-gray-600 mb-3">
                                        Complete real-time monitoring system
                                        with custom single-line diagrams. SCADA
                                        = SLD = Live Custom System
                                    </p>
                                    <div className="grid gap-3">
                                        {scadaSldTiers.map((tier) => (
                                            <div
                                                key={tier.name}
                                                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                                                    selectedScadaSld?.name ===
                                                    tier.name
                                                        ? "border-emerald-500 bg-emerald-50"
                                                        : "border-gray-200 hover:border-gray-300"
                                                } ${
                                                    tier.recommended
                                                        ? "ring-2 ring-blue-200"
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    setSelectedScadaSld(selectedScadaSld?.name === tier.name ? null : tier)
                                                }
                                            >
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="font-medium">
                                                                {tier.name}
                                                            </h4>
                                                            {tier.recommended && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="text-xs bg-blue-100 text-blue-800"
                                                                >
                                                                    Recommended
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-gray-600">
                                                            Up to{" "}
                                                            {tier.maxDevices}{" "}
                                                            devices
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="font-bold text-emerald-600">
                                                            {formatCurrency(
                                                                tier.price
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            ₹
                                                            {Math.round(
                                                                tier.price /
                                                                    tier.maxDevices
                                                            )}
                                                            /device avg
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-1 text-xs text-gray-600">
                                                    {tier.features
                                                        .slice(0, 6)
                                                        .map(
                                                            (
                                                                feature,
                                                                index
                                                            ) => (
                                                                <div
                                                                    key={index}
                                                                    className="flex items-center gap-1"
                                                                >
                                                                    <div className="w-1 h-1 bg-emerald-500 rounded-full" />
                                                                    {feature}
                                                                </div>
                                                            )
                                                        )}
                                                    {tier.features.length >
                                                        6 && (
                                                        <div className="text-gray-500">
                                                            +
                                                            {tier.features
                                                                .length -
                                                                6}{" "}
                                                            more features
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Data Logging Configuration Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Database className="h-5 w-5 text-emerald-600" />
                                    Data Logging Configuration
                                </CardTitle>
                                <CardDescription>
                                    Configure data logging intervals and storage
                                    duration for optimal monitoring
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label className="text-base font-semibold">
                                        Logging Interval & Storage
                                    </Label>
                                    <div className="grid gap-3 mt-3">
                                        {dataLoggingTiers.map((tier) => (
                                            <div
                                                key={tier.name}
                                                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                                                    selectedDataLogging.name ===
                                                    tier.name
                                                        ? "border-emerald-500 bg-emerald-50"
                                                        : "border-gray-200 hover:border-gray-300"
                                                }`}
                                                onClick={() =>
                                                    setSelectedDataLogging(tier)
                                                }
                                            >
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium">
                                                                {tier.interval}{" "}
                                                                intervals
                                                            </span>
                                                            <Badge
                                                                variant="outline"
                                                                className="text-xs"
                                                            >
                                                                {
                                                                    tier.storageMonths
                                                                }{" "}
                                                                months storage
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            {tier.description}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="font-medium">
                                                            {tier.pricePerMeter >
                                                            0
                                                                ? `₹${tier.pricePerMeter}/meter/month`
                                                                : "Included"}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {selectedDataLogging.pricePerMeter > 0 && (
                                    <div>
                                        <Label htmlFor="customLogging">
                                            Meters with{" "}
                                            {selectedDataLogging.interval}{" "}
                                            logging
                                        </Label>
                                        <Input
                                            id="customLogging"
                                            type="number"
                                            min="0"
                                            max={meterCount}
                                            value={customLoggingMeters}
                                            onChange={(e) =>
                                                setCustomLoggingMeters(
                                                    Number.parseInt(
                                                        e.target.value
                                                    ) || 0
                                                )
                                            }
                                            className="mt-1"
                                            placeholder={`Max ${meterCount} meters`}
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Leave 0 to apply to all {meterCount}{" "}
                                            meters. Annual cost: ₹
                                            {selectedDataLogging.pricePerMeter *
                                                12}
                                            /meter
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Advanced Features Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Mail className="h-5 w-5 text-emerald-600" />
                                    Advanced Features & Add-ons
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Mail Alerts */}
                                <div>
                                    <Label className="text-base font-semibold">
                                        Intelligent Alert System
                                    </Label>
                                    <p className="text-sm text-gray-600 mb-3">
                                        Multi-channel notification system with
                                        smart routing and escalation
                                    </p>
                                    <div className="grid gap-3">
                                        {mailAlertTiers.map((tier) => (
                                            <div
                                                key={tier.name}
                                                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                                                    selectedMailAlert?.name ===
                                                    tier.name
                                                        ? "border-emerald-500 bg-emerald-50"
                                                        : "border-gray-200 hover:border-gray-300"
                                                }`}
                                                onClick={() =>
                                                    setSelectedMailAlert(
                                                        selectedMailAlert?.name ===
                                                            tier.name
                                                            ? null
                                                            : tier
                                                    )
                                                }
                                            >
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <span className="font-medium">
                                                            {tier.name}
                                                        </span>
                                                        <span className="text-sm text-gray-600 ml-2">
                                                            (Up to{" "}
                                                            {tier.maxDevices}{" "}
                                                            devices)
                                                        </span>
                                                        <div className="text-xs text-gray-600 mt-1">
                                                            {tier.features.join(
                                                                " • "
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="font-medium">
                                                        {formatCurrency(
                                                            tier.price
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {/* Support Tiers */}
                                <div>
                                    <Label className="text-base font-semibold">
                                        Support & Maintenance
                                    </Label>
                                    <div className="grid gap-3 mt-3">
                                        {supportTiers.map((tier) => (
                                            <div
                                                key={tier.name}
                                                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                                                    selectedSupport.name ===
                                                    tier.name
                                                        ? "border-emerald-500 bg-emerald-50"
                                                        : "border-gray-200 hover:border-gray-300"
                                                }`}
                                                onClick={() =>
                                                    setSelectedSupport(tier)
                                                }
                                            >
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium">
                                                                {tier.name}
                                                            </span>
                                                            <Badge
                                                                variant="outline"
                                                                className="text-xs"
                                                            >
                                                                {
                                                                    tier.responseTime
                                                                }{" "}
                                                                response
                                                            </Badge>
                                                        </div>
                                                        <div className="text-xs text-gray-600 mt-1">
                                                            {tier.features.join(
                                                                " • "
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="font-medium">
                                                            {tier.price > 0
                                                                ? `₹${tier.price}/month`
                                                                : "Included"}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            per site
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {/* Other Add-ons */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id="reports"
                                                checked={scheduledReports}
                                                onChange={(e) =>
                                                    setScheduledReports(
                                                        e.target.checked
                                                    )
                                                }
                                                className="rounded border-gray-300"
                                            />
                                            <Label
                                                htmlFor="reports"
                                                className="text-sm"
                                            >
                                                Scheduled Reports (₹299/month)
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id="training"
                                                checked={onSiteTraining}
                                                onChange={(e) =>
                                                    setOnSiteTraining(
                                                        e.target.checked
                                                    )
                                                }
                                                className="rounded border-gray-300"
                                            />
                                            <Label
                                                htmlFor="training"
                                                className="text-sm"
                                            >
                                                On-site Training (₹2,500
                                                one-time)
                                            </Label>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id="amc"
                                                checked={gatewayAmc}
                                                onChange={(e) =>
                                                    setGatewayAmc(
                                                        e.target.checked
                                                    )
                                                }
                                                className="rounded border-gray-300"
                                            />
                                            <Label
                                                htmlFor="amc"
                                                className="text-sm"
                                            >
                                                Gateway AMC (₹799/gateway/year)
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id="erp"
                                                checked={erpIntegration}
                                                onChange={(e) =>
                                                    setErpIntegration(
                                                        e.target.checked
                                                    )
                                                }
                                                className="rounded border-gray-300"
                                            />
                                            <Label
                                                htmlFor="erp"
                                                className="text-sm"
                                            >
                                                ERP Integration (₹18,000
                                                one-time)
                                            </Label>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Pricing Options Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="h-5 w-5 text-emerald-600" />
                                    Pricing Options
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="discount">
                                            Discount (%)
                                        </Label>
                                        <Input
                                            id="discount"
                                            type="number"
                                            min="0"
                                            max="50"
                                            value={discount}
                                            onChange={(e) =>
                                                setDiscount(
                                                    Number.parseInt(
                                                        e.target.value
                                                    ) || 0
                                                )
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                    <div className="flex items-center space-x-2 mt-6">
                                        <input
                                            type="checkbox"
                                            id="gst"
                                            checked={includeGst}
                                            onChange={(e) =>
                                                setIncludeGst(e.target.checked)
                                            }
                                            className="rounded border-gray-300"
                                        />
                                        <Label htmlFor="gst">
                                            Include GST (18%)
                                        </Label>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Summary Panel */}
                    <div className="space-y-6">
                        <Card className="sticky top-6 border-emerald-200">
                            <CardHeader className="bg-emerald-50">
                                <CardTitle className="flex items-center gap-2 text-emerald-800">
                                    <Wrench className="h-5 w-5" />
                                    Quote Summary
                                </CardTitle>
                                <CardDescription className="text-emerald-700">
                                    {meterCount} meter
                                    {meterCount !== 1 ? "s" : ""} •{" "}
                                    {currentTier?.name || "Enterprise"}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 pt-6">
                                <div className="space-y-2 text-sm">
                                    {/* ...cost breakdown... */}
                                    <div className="flex justify-between">
                                        <span>
                                            Platform ({meterCount} meters)
                                        </span>
                                        <span className="font-medium">
                                            {formatCurrency(costs.platformCost)}
                                        </span>
                                    </div>
                                    {costs.hardwareCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>
                                                Hardware ({gateways} gateways)
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.hardwareCost
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.simCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>SIM Cards ({sims})</span>
                                            <span className="font-medium">
                                                {formatCurrency(costs.simCost)}
                                            </span>
                                        </div>
                                    )}
                                    {costs.installationCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>Installation</span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.installationCost
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.scadaSldCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>Live SCADA & SLD</span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.scadaSldCost
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.mailAlertCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>Alert System</span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.mailAlertCost
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.dataLoggingCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>
                                                {selectedDataLogging.interval}{" "}
                                                Logging (annual)
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.dataLoggingCost
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.reportsCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>Reports (annual)</span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.reportsCost
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.supportCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>
                                                {selectedSupport.name} (annual)
                                            </span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.supportCost
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.trainingCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>Training</span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.trainingCost
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.amcCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>Gateway AMC</span>
                                            <span className="font-medium">
                                                {formatCurrency(costs.amcCost)}
                                            </span>
                                        </div>
                                    )}
                                    {costs.erpCost > 0 && (
                                        <div className="flex justify-between">
                                            <span>ERP Integration</span>
                                            <span className="font-medium">
                                                {formatCurrency(costs.erpCost)}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                <div className="space-y-2 text-sm">
                                    {/* ...subtotal, discount, gst... */}
                                    <div className="flex justify-between">
                                        <span>Subtotal</span>
                                        <span className="font-medium">
                                            {formatCurrency(costs.subtotal)}
                                        </span>
                                    </div>
                                    {costs.discountAmount > 0 && (
                                        <div className="flex justify-between text-green-600">
                                            <span>Discount ({discount}%)</span>
                                            <span className="font-medium">
                                                -
                                                {formatCurrency(
                                                    costs.discountAmount
                                                )}
                                            </span>
                                        </div>
                                    )}
                                    {costs.gstAmount > 0 && (
                                        <div className="flex justify-between">
                                            <span>GST (18%)</span>
                                            <span className="font-medium">
                                                {formatCurrency(
                                                    costs.gstAmount
                                                )}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span className="text-emerald-600">
                                        {formatCurrency(costs.total)}
                                    </span>
                                </div>

                                <div className="text-center text-sm text-gray-600 space-y-1">
                                    <div>
                                        Monthly equivalent:{" "}
                                        {formatCurrency(costs.total / 12)}
                                    </div>
                                    <div>
                                        Per meter cost:{" "}
                                        {formatCurrency(
                                            costs.total / meterCount
                                        )}
                                    </div>
                                </div>

                                {/* MODIFIED: Added onClick handlers to buttons */}
                                <Button
                                    className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700"
                                    size="lg"
                                    onClick={prepareAndShowPopup}
                                >
                                    Generate Professional Quote
                                </Button>

                                <Button
                                    variant="outline"
                                    className="w-full bg-transparent"
                                    size="sm"
                                    onClick={handleDownloadPdf}
                                    disabled={isGeneratingPdf}
                                >
                                    {isGeneratingPdf
                                        ? "Generating PDF..."
                                        : "Download Detailed PDF"}
                                </Button>

                                <div className="text-xs text-center text-gray-500 mt-2">
                                    Quote valid for 30 days • All prices in INR
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* NEW: Render the EmailQuotePopup component */}
            <EmailQuotePopup
                isOpen={showEmailPopup}
                onClose={() => setShowEmailPopup(false)}
                quoteSummary={summaryForPopup}
                calculatorType="Premium SCADA Calculator"
            />
            {/* PDF Document - Hidden, rendered only for PDF generation */}
            {isGeneratingPdf && (
                <div
                    style={{
                        position: "absolute",
                        left: "-9999px",
                        top: 0,
                        isolation: "isolate",
                        all: "initial",
                    }}
                >
                    <div
                        style={{
                            fontFamily: "system-ui, -apple-system, sans-serif",
                            color: "#000000",
                            backgroundColor: "#ffffff",
                        }}
                    >
                        <QuotePDFDocument
                            quoteData={calculateTotal()}
                            meterCount={meterCount}
                            gateways={gateways}
                            sims={sims}
                            discount={discount}
                        />
                    </div>
                </div>
            )}
        </>
    );
}
