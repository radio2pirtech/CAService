import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const About = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="bg-gray-50 min-h-screen pt-20">
            {/* Header / Hero Section */}
            <div className="bg-blue-900 text-white py-16">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">About Us</h1>
                    <p className="text-xl text-blue-200">K P Chaudhary & Co. | Chartered Accountants</p>
                </div>
            </div>

            <section className="py-16 px-4 md:px-12">
                <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-8 md:p-12">
                    {/* Heading */}
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">K P Chaudhary & Co.</h2>
                        <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
                        <p className="mt-6 text-xl text-gray-600 italic">
                            Complete Financial Solutions Under One Roof for Over a Decade
                        </p>
                    </div>

                    {/* About Content */}
                    <div className="space-y-8 text-gray-700 leading-relaxed text-lg">
                        <p>
                            <strong className="text-blue-900">K P Chaudhary & Co.</strong>, founded by <strong className="text-blue-900">CA Kamlesh P. Chaudhary</strong>, is a professionally managed Chartered Accountancy firm based in <strong>Ahmedabad, Gujarat</strong>. For more than a decade, we have been dedicated to <strong>delivering end-to-end financial, taxation, advisory, and compliance solutions under one roof</strong>, tailored to the unique needs of each client.
                        </p>
                        <p>
                            Recognized as one of the <strong>Best CA Firms in Ahmedabad</strong>, we offer a unique blend of <strong>technical expertise, personalized service, and ethical practice.</strong> Whether you're a Start-up, MSME, Growing Enterprise, Corporate, or an Individual Professional, we provide the strategic insight and dependable support needed to succeed in today’s competitive environment.
                        </p>

                        <div className="bg-blue-50 p-6 rounded-xl border-l-4 border-blue-900 my-8">
                            <h3 className="text-xl font-bold text-blue-900 mb-4">Our Core Services Include:</h3>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 list-disc list-inside">
                                <li>Project Finance & All Types of Loans</li>
                                <li>MSME Government Grants & Subsidies</li>
                                <li>Direct Tax Consultancy</li>
                                <li>Indirect Tax Consultancy (GST)</li>
                                <li>Audit & Assurance Services</li>
                                <li>Company Law & Secretarial Consultancy</li>
                                <li>Management Consultancy</li>
                                <li>Investment & Insurance Advisory</li>
                                <li>Accounting Outsourcing & Bookkeeping</li>
                                <li>Business Support Services</li>
                            </ul>
                        </div>

                        <p>
                            With a growing presence across <strong>Gujarat</strong>, we specialize in delivering timely, value-driven, and high-quality services with a <strong>client-first approach.</strong> Every engagement is led by a senior professional or <strong>personally by CA Kamlesh P. Chaudhary</strong>—ensuring accountability, clarity, and impactful results.
                        </p>

                        <hr className="border-gray-200" />

                        {/* Why Choose Us */}
                        <div>
                            <h3 className="text-2xl font-bold text-gray-900 border-b-4 border-blue-900 inline-block pb-2 mb-6">
                                Why Choose Us?
                            </h3>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    "Over a decade of experience serving Start-ups, MSMEs, and Corporates",
                                    "One-stop solution for Tax, Finance, Audit, and Compliance",
                                    "Personalized attention with professional depth",
                                    "Strong focus on MSMEs and Growing Businesses",
                                    "Client-first approach with ethical and transparent practices",
                                    "Quick turnaround with high technical accuracy",
                                    "Long-term partnerships focused on growth",
                                    "Timely, practical, and growth-focused solutions"
                                ].map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <i className="fas fa-check-circle text-amber-500 mt-1"></i>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <p className="bg-amber-50 p-4 rounded-lg text-center font-medium border border-amber-100">
                            <strong>At K P Chaudhary & Co.</strong>, we are more than just advisors—we are your <strong className="text-amber-600">trusted growth partners</strong> in your financial success.
                        </p>

                        <hr className="border-gray-200" />

                        {/* Mission & Vision */}
                        <div className="grid md:grid-cols-2 gap-12">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 border-b-4 border-blue-900 inline-block pb-2 mb-6">
                                    Our Mission
                                </h3>
                                <p className="mb-4">
                                    At <strong>K P Chaudhary & Co.</strong>, our mission is to provide <strong>comprehensive, dependable, and ethical financial solutions</strong> tailored to the unique needs of every client. We are committed to delivering excellence across taxation, audit, advisory, compliance, and financial planning <strong>all under one roof.</strong>
                                </p>
                                <p>
                                    We strive to empower <strong>Start-ups, MSMEs, Corporates, and Individuals</strong> by offering technically sound, timely, and growth-oriented services with a strong emphasis on integrity.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 border-b-4 border-blue-900 inline-block pb-2 mb-6">
                                    Our Vision
                                </h3>
                                <p className="mb-4">
                                    Our vision is to be recognized as a <strong>trusted and top-tier Chartered Accountancy firm in Gujarat and across India</strong>, known for our <strong>professional integrity, personalized service, and impactful results.</strong>
                                </p>
                                <p>
                                    We aim to be the <strong>go-to growth partner for your businesses at every stage</strong>—from emerging startups to established enterprises—by combining deep domain expertise, modern practices, and proactive advisory.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Founder Section */}
                <section className="mt-20">
                    <div className="max-w-5xl mx-auto">
                        <div className="flex flex-col md:flex-row bg-white rounded-2xl shadow-xl overflow-hidden">
                            <div className="md:w-1/3 bg-gradient-to-br from-blue-900 to-blue-700 relative min-h-[300px] flex items-center justify-center overflow-hidden">
                                <img
                                    src="https://cakpchaudhary.com/images/Founder1.jpg"
                                    alt="CA Kamlesh P. Chaudhary"
                                    className="absolute inset-0 w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.parentElement.querySelector('.fallback').style.display = 'flex';
                                    }}
                                />
                                <div className="fallback hidden text-center text-white p-6 absolute inset-0 flex-col items-center justify-center bg-gradient-to-br from-blue-900 to-blue-700">
                                    <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center border-4 border-white/30">
                                        <i className="fas fa-user-tie text-6xl"></i>
                                    </div>
                                    <p className="text-lg font-semibold">CA Kamlesh P. Chaudhary</p>
                                    <p className="text-blue-200 text-sm">Founder & Senior Partner</p>
                                </div>
                            </div>
                            <div className="md:w-2/3 p-8 md:p-12">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-16 h-16 rounded-full overflow-hidden bg-blue-100 flex-shrink-0 border-2 border-blue-900">
                                        <img
                                            src="https://cakpchaudhary.com/images/Founder1.jpg"
                                            alt="CA Kamlesh P. Chaudhary"
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.parentElement.innerHTML = '<i class="fas fa-user-tie text-2xl text-blue-900 flex items-center justify-center h-full"></i>';
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900">CA Kamlesh P. Chaudhary</h2>
                                        <p className="text-blue-900 font-medium">Founder & Senior Partner</p>
                                    </div>
                                </div>
                                <div className="w-20 h-1 bg-amber-500 mb-6"></div>
                                <p className="text-gray-700 mb-6 leading-relaxed">
                                    A senior Chartered Accountant, founded <strong>KP Chaudhary & Co.</strong> in 2015 with a vision to provide comprehensive financial and business advisory solutions under one roof.
                                </p>
                                <p className="text-gray-600 leading-relaxed text-sm">
                                    He is a Fellow Member of the Institute of Chartered Accountants of India (ICAI) with over a decade of professional experience in Project Finance, Government Subsidies, Taxation, Audit, GST, Income Tax, and ROC Compliance. His expertise spans across Investment Advisory, Insurance Planning, Accounting Outsourcing, and Risk Management. CA Kamlesh is known for delivering result-oriented and growth-focused solutions, making him one of the top Chartered Accountants in Ahmedabad.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </section>
        </div>
    );
};

export default About;
