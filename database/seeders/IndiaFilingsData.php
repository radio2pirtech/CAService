<?php

/**
 * IndiaFilingsData – Reference data file.
 *
 * Each category has:
 *   category           – Display name
 *   slug               – URL-friendly key
 *   icon               – Font Awesome class
 *   short_description  – Brief teaser (used on home/card views)
 *   long_description   – Full marketing description (used on category/service pages)
 *   services           – Array of service entries (name, price, short_description, pricing_plans)
 *
 * This file is NOT a Laravel seeder class – it is a shared data reference.
 * The actual seeding logic lives in ServicesSeeder.php.
 */

$indiaFilingsData = [

    // ── STARTUP DESK ──────────────────────────────────────────────────────────
    [
        'category'          => 'STARTUP Desk',
        'slug'              => 'startup-desk',
        'icon'              => 'fa-rocket',
        'short_description' => 'Quickly establish your business structure with our streamlined registration packages.',
        'long_description'  => 'Begin your entrepreneurial journey with confidence. We provide end-to-end support for choosing the right business entity — from a simple Sole Proprietorship to a fully incorporated Private Limited Company. Our team handles all government filings, MCA portal submissions, name approval, PAN/TAN allocation, and ensures you receive all foundational legal documents to become operational fast. Whether you are a first-time entrepreneur or expanding your venture, we make the process seamless, transparent, and affordable.',
        'services'          => [
            ['name' => 'Proprietorship',                      'price' => 499,  'short_description' => 'Start your solo business instantly with the simplest and most affordable business structure.'],
            ['name' => 'Partnership',                         'price' => 999,  'short_description' => 'Register your Partnership Firm with a legally binding deed between two or more partners.'],
            ['name' => 'One Person Company (OPC)',             'price' => 4999, 'short_description' => 'Enjoy limited liability as a solo founder with a One Person Company structure.'],
            ['name' => 'Limited Liability Partnership (LLP)', 'price' => 4999, 'short_description' => 'Form an LLP combining the flexibility of partnership with limited liability protection.'],
            ['name' => 'Private Limited Company',             'price' => 4999, 'short_description' => 'Incorporate India\'s most preferred startup structure — trusted, scalable, and investor-ready.'],
        ],
    ],

    // ── REGISTRATIONS DESK ───────────────────────────────────────────────────
    [
        'category'          => 'REGISTRATIONS Desk',
        'slug'              => 'registrations-desk',
        'icon'              => 'fa-id-card',
        'short_description' => 'Secure all mandatory licenses and certifications for legal operations.',
        'long_description'  => 'Navigate complex regulatory requirements effortlessly. From food safety certifications (FSSAI) and Startup India recognition to digital signatures, trade licenses, and import-export codes — we manage registrations across multiple government portals, ensuring timely approvals and accurate documentation. Our team coordinates with the relevant authorities so you can stay compliant while focusing on business growth. We cover everything from basic MSME Udyam registration to advanced international trade codes and ISO certification.',
        'services'          => [
            ['name' => 'Startup India Registration',              'price' => 4999, 'short_description' => 'Get DPIIT recognition and unlock tax exemptions, government grants, and startup benefits.'],
            ['name' => 'Trade License',                           'price' => 1499, 'short_description' => 'Obtain a mandatory Trade License from your local municipality to operate legally.'],
            ['name' => 'FSSAI Registration',                      'price' => 499,  'short_description' => 'Mandatory food safety registration for small food businesses with turnover below ₹12 lakh.'],
            ['name' => 'FSSAI License',                           'price' => 2499, 'short_description' => 'Get a State or Central FSSAI License for medium and large food businesses across India.'],
            ['name' => 'Halal License & Certification',           'price' => null, 'short_description' => 'Certify your products as Halal and expand your reach to Muslim consumers in India and abroad.'],
            ['name' => 'ICEGATE Registration',                    'price' => 1999, 'short_description' => 'Register on the ICEGATE portal for seamless online customs filing and port clearances.'],
            ['name' => 'Import Export Code (IEC)',                'price' => 1499, 'short_description' => 'Obtain your IEC and start trading internationally with full DGFT recognition.'],
            ['name' => 'Legal Entity Identifier (LEI) Code',      'price' => 1999, 'short_description' => 'Get your LEI Code — mandatory for entities in large financial and derivative transactions.'],
            ['name' => 'ISO Registration',                        'price' => 2499, 'short_description' => 'Enhance business credibility and win larger clients with internationally recognized ISO certification.'],
            ['name' => 'Professional Tax Registration',           'price' => 1999, 'short_description' => 'Comply with state-mandated Professional Tax registration for your business and employees.'],
            ['name' => 'Digital Signature Certificate (DSC)',     'price' => 699,  'short_description' => 'Get a legally valid DSC for secure online document signing and e-government portal access.'],
            ['name' => 'Udyam Registration',                      'price' => 499,  'short_description' => 'Register your MSME on the Udyam portal and unlock government subsidies and credit schemes.'],
        ],
    ],

    // ── TRADEMARK & INTELLECTUAL PROPERTY ────────────────────────────────────
    [
        'category'          => 'TRADEMARK & INTELLECTUAL PROPERTY',
        'slug'              => 'trademark-ip',
        'icon'              => 'fa-copyright',
        'short_description' => 'Safeguard your brand identity and innovations effectively.',
        'long_description'  => 'Protect what makes your business unique. Our intellectual property experts conduct prior art searches, prepare trademark applications, and respond to registry objections — ensuring robust legal protection for your logos, brand names, taglines, and creative assets across India and internationally. A registered trademark is valid for 10 years and is your strongest defence against infringement. We also offer expedited filing for businesses requiring faster brand protection.',
        'services'          => [
            ['name' => 'Trademark Registration',            'price' => 1999, 'short_description' => 'Protect your brand name and logo with a legally registered trademark valid for 10 years.'],
            ['name' => 'Expedited Trademark Registration',  'price' => 1999, 'short_description' => 'Get priority examination of your trademark application for faster brand protection.'],
        ],
    ],

    // ── GST SERVICES ─────────────────────────────────────────────────────────
    [
        'category'          => 'GST SERVICES',
        'slug'              => 'gst-services',
        'icon'              => 'fa-file-invoice-dollar',
        'short_description' => 'Handle GST compliance from registration to advanced filings.',
        'long_description'  => 'Simplify your entire GST management with expert assistance. We cover new GST registration, monthly and annual return filing (GSTR-1, GSTR-3B, GSTR-9), amendments to registration, LUT bond filing for exporters, and revocation of cancelled registrations. Our qualified accountants reconcile your input tax credits, handle GST notices, and keep your business audit-ready and penalty-free throughout the year. All filings are handled digitally through the GST portal with complete transparency.',
        'services'          => [
            ['name' => 'GST Registration', 'price' => 1499, 'short_description' => 'Register your business for GST and get your GSTIN to collect tax and claim input credits.'],
            [
                'name'              => 'GST Return Filing (by Accountant)',
                'price'             => null,
                'short_description' => 'Timely GST return filing by qualified accountants — monthly and annual packages available.',
                'pricing_plans'     => [
                    ['name' => '1. Monthly',                  'price' => 999,   'features' => 'Monthly GSTR-1 & GSTR-3B filing with expert review and ITC reconciliation.'],
                    ['name' => '2. Turnover up to 25 lakh',   'price' => 8999,  'features' => 'Full-year annual support for small businesses including all monthly returns and GSTR-9.'],
                    ['name' => '3. Turnover up to 50 lakh',   'price' => 17999, 'features' => 'Comprehensive annual compliance package with priority support and dedicated accountant.'],
                ],
            ],
            ['name' => 'GST LUT Form',                        'price' => 1499, 'short_description' => 'File a GST LUT to export goods and services without paying IGST upfront.'],
            ['name' => 'GST Annual Return Filing (GSTR-9)',   'price' => 7499, 'short_description' => 'File your GSTR-9 Annual Return accurately with expert CA help to summarise GST activity.'],
            ['name' => 'GST Amendment',                       'price' => 999,  'short_description' => 'Update or correct your GST registration details such as address, contact, or business info.'],
            ['name' => 'GST Revocation',                      'price' => 2499, 'short_description' => 'Revoke a cancelled GST registration and restore your ability to do business under GST.'],
            ['name' => 'GSTR-10 Filing',                      'price' => 1499, 'short_description' => 'File the mandatory GSTR-10 final return when your GST registration is cancelled.'],
        ],
    ],

    // ── INCOME TAX SERVICES ───────────────────────────────────────────────────
    [
        'category'          => 'INCOME TAX SERVICES',
        'slug'              => 'income-tax-services',
        'icon'              => 'fa-calculator',
        'short_description' => 'Accurate tax filing for individuals and businesses alike.',
        'long_description'  => 'Maximize deductions and minimize tax liabilities with professional income tax support from our qualified CAs. From straightforward salaried ITR-1 filings to complex business returns with audit support, TDS quarterly filings, international remittance forms (15CA-15CB), and updated returns (ITR-U), we provide error-free submissions and optimal tax planning tailored to your income profile. We also handle notices, demand resolution, and refund follow-ups to ensure complete peace of mind.',
        'services'          => [
            [
                'name'              => 'Income Tax E-Filing',
                'price'             => null,
                'short_description' => 'File your Income Tax Return accurately with expert CA guidance — salaried or business plans available.',
                'pricing_plans'     => [
                    ['name' => '1. Salaried ITR',                       'price' => 699,  'features' => 'Simple salaried returns (ITR-1/2) with Form 16 processing and refund tracking.'],
                    ['name' => '2. Business ITR without Accounting',    'price' => 1499, 'features' => 'Presumptive / business income returns (ITR-3/4) with deduction optimisation.'],
                    ['name' => '3. Business ITR with Accounting',       'price' => 2499, 'features' => 'Full bookkeeping, P&L and Balance Sheet preparation, and ITR-3 with audit support.'],
                ],
            ],
            ['name' => 'Partnership Firm / LLP / Company ITR Filing', 'price' => 2499, 'short_description' => 'Accurate and timely income tax return filing for partnership firms, LLPs, and companies.'],
            ['name' => '15CA – 15CB Filing',                           'price' => 2499, 'short_description' => 'Comply with foreign remittance norms for overseas payments with 15CA and CA-certified 15CB.'],
            ['name' => 'TAN Registration',                             'price' => 499,  'short_description' => 'Obtain your TAN to legally deduct and deposit TDS as required under the Income Tax Act.'],
            [
                'name'              => 'TDS Return Filing',
                'price'             => null,
                'short_description' => 'Timely TDS return filing by experts to avoid penalties, interest, and income tax notices.',
                'pricing_plans'     => [
                    ['name' => '1. TDS Return Filing Only',             'price' => 4999, 'features' => 'Quarterly TDS return filing with challan reconciliation and Form 16/16A generation.'],
                    ['name' => '2. TDS Filing with support – 1 Year',  'price' => 7999, 'features' => 'Full annual TDS management across all quarters with notice handling and unlimited revisions.'],
                ],
            ],
            [
                'name'              => 'Revised ITR Return (ITR-U)',
                'price'             => null,
                'short_description' => 'File an Updated Return (ITR-U) to correct mistakes in your original ITR and avoid notices.',
                'pricing_plans'     => [
                    ['name' => '1. Salaried ITR',                       'price' => 699,  'features' => 'Updated salaried returns (ITR-U for ITR-1/2) with additional tax computation and e-filing.'],
                    ['name' => '2. Business ITR without Accounting',    'price' => 1499, 'features' => 'Updated business returns with presumptive income computation.'],
                    ['name' => '3. Business ITR with Accounting',       'price' => 2499, 'features' => 'Full bookkeeping review and ITR-U with P&L preparation.'],
                ],
            ],
        ],
    ],

    // ── MCA SERVICES ─────────────────────────────────────────────────────────
    [
        'category'          => 'MCA SERVICES',
        'slug'              => 'mca-services',
        'icon'              => 'fa-balance-scale',
        'short_description' => 'Maintain ROC compliance for companies and LLPs.',
        'long_description'  => 'Keep your entity in good standing with the Ministry of Corporate Affairs. Our company secretaries and legal experts handle annual filings (AOC-4, MGT-7, Form 11), director KYC, structural changes (name change, registered office, capital increase), share transfers, and complete closure processes. From DIN activation to winding up, we manage the entire corporate lifecycle to help you avoid penalties, director disqualification, and company strike-off.',
        'services'          => [
            ['name' => 'Company Compliance',                    'price' => null, 'short_description' => 'Stay compliant with all annual ROC filings and avoid penalties or company strike-off.'],
            ['name' => 'LLP Compliance',                        'price' => null, 'short_description' => 'Meet all annual LLP compliance obligations — Form 8, Form 11, and income tax filings.'],
            ['name' => 'OPC Compliance',                        'price' => null, 'short_description' => 'Keep your One Person Company fully compliant with annual ROC and tax obligations.'],
            ['name' => 'Company Name Change',                   'price' => null, 'short_description' => 'Legally change your company name through MCA with full resolution and ROC filing support.'],
            ['name' => 'Registered Office Change',              'price' => null, 'short_description' => 'Change your registered office address with complete ROC compliance and filing support.'],
            [
                'name'              => 'DIN eKYC Filing',
                'price'             => null,
                'short_description' => 'Keep your Director Identification Number active with mandatory annual eKYC filing.',
                'pricing_plans'     => [
                    ['name' => '1. Single',              'price' => 999,  'features' => 'DIR-3 KYC filing for one director — OTP-based verification with same-day processing.'],
                    ['name' => '2. Dual DIN eKYC Filing','price' => 1699, 'features' => 'DIR-3 KYC filing for two directors — bulk discount with OTP-based verification.'],
                ],
            ],
            ['name' => 'DIN Reactivation',                      'price' => null, 'short_description' => 'Reactivate a deactivated DIN and restore director status through DIR-3 KYC filing.'],
            ['name' => 'Director Change',                       'price' => null, 'short_description' => 'Add or change directors in your company with proper MCA filings and board resolutions.'],
            ['name' => 'Director Removal',                      'price' => null, 'short_description' => 'Lawfully remove a director with proper MCA filings and statutory notices.'],
            ['name' => 'ADT-1 Filing',                          'price' => null, 'short_description' => 'File Form ADT-1 to inform the ROC about your company\'s newly appointed statutory auditor.'],
            ['name' => 'DPT-3 Filing',                          'price' => null, 'short_description' => 'File annual DPT-3 to disclose outstanding loans not classified as deposits.'],
            ['name' => 'LLP Form 11 Filing',                    'price' => null, 'short_description' => 'File the mandatory LLP Annual Return (Form 11) with partner and business details.'],
            ['name' => 'MOA Amendment',                         'price' => null, 'short_description' => 'Update your company\'s Memorandum of Association to reflect changes in business objectives.'],
            ['name' => 'AOA Amendment',                         'price' => null, 'short_description' => 'Amend your Articles of Association to update governance rules or share structure.'],
            ['name' => 'Authorized Capital Increase',           'price' => null, 'short_description' => 'Increase your company\'s authorized share capital to support new funding rounds.'],
            ['name' => 'Share Transfer',                        'price' => null, 'short_description' => 'Execute a lawful share transfer with all required documentation and ROC compliance.'],
            ['name' => 'Winding Up – LLP',                      'price' => null, 'short_description' => 'Close your LLP formally through a voluntary winding-up process with MCA filings.'],
            ['name' => 'Winding Up – Company',                  'price' => null, 'short_description' => 'Formally dissolve your private or public company through the proper MCA winding-up procedure.'],
            ['name' => 'Commencement Certificate (INC-20A)',    'price' => null, 'short_description' => 'File the mandatory INC-20A declaration to legally commence your company\'s business operations.'],
        ],
    ],

    // ── PROJECT FINANCE SOLUTIONS ─────────────────────────────────────────────
    [
        'category'          => 'PROJECT FINANCE SOLUTIONS',
        'slug'              => 'project-finance-solutions',
        'icon'              => 'fa-chart-line',
        'short_description' => 'Access funding for expansion and operations.',
        'long_description'  => 'Fuel your business growth with customized loan solutions designed for every stage of your venture. We connect businesses and individuals with the right lenders for project term loans, working capital facilities, property-backed loans, vehicle financing, education loans, home loans, and personal loans. Our finance advisors assess your credit profile, help prepare a strong credit proposal, and manage the entire application and sanction process — ensuring quick disbursements at competitive interest rates.',
        'services'          => [
            ['name' => 'Project Term Loan (Factory Building & Plant Machinery)', 'price' => null, 'short_description' => 'Long-term project financing for industrial construction and equipment procurement.'],
            ['name' => 'Term Loan Against Property',                              'price' => null, 'short_description' => 'Unlock the value of your property with a high-value secured term loan for business growth.'],
            ['name' => 'Vehicle / Car Loan',                                      'price' => null, 'short_description' => 'Financing for commercial and personal vehicles for business or individual use.'],
            ['name' => 'Unsecured Business Loan',                                 'price' => null, 'short_description' => 'Collateral-free business loans based on cash flow and creditworthiness for quick capital.'],
            ['name' => 'Home Loan',                                               'price' => null, 'short_description' => 'Affordable home financing for purchase, construction, or renovation of residential properties.'],
            ['name' => 'Working Capital Loan',                                    'price' => null, 'short_description' => 'Short-term credit to fund daily operations including raw material, payroll, and inventory.'],
            ['name' => 'Education Loan',                                          'price' => null, 'short_description' => 'Fund higher education in India or abroad with a structured loan from leading banks.'],
            ['name' => 'Commercial Property Loan',                                'price' => null, 'short_description' => 'Finance the purchase of office spaces, warehouses, or commercial units for your business.'],
            ['name' => 'Personal Loan',                                           'price' => null, 'short_description' => 'Unsecured multi-purpose personal loans for travel, medical emergencies, or any personal need.'],
        ],
    ],
];
