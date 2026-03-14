import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/Card';
import { Link } from 'react-router-dom';
import { QrCode, Smartphone, Box, BarChart3, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50">
      <Navbar />
      
      <main>
        {/* Hero Section */}
        <section className="relative px-4 pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-slate-50 dark:from-indigo-900/20 dark:via-slate-950 dark:to-slate-950"></div>
          <div className="container mx-auto max-w-5xl text-center">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
              Bring Your Menu to <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-600">Life in 3D</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-12 max-w-3xl mx-auto leading-relaxed">
              Upload 3D models of your food, generate QR codes, and let your customers explore your dishes interactively before they order.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/signup">
                <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8">
                  Start for Free
                </Button>
              </Link>
              <Link to="/view/demo">
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg h-14 px-8">
                  View Demo
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-white dark:bg-slate-900">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to modernize your menu</h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">Simple tools for restaurants, magical experiences for customers.</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { icon: Box, title: '3D Food Viewing', desc: 'Let customers rotate and zoom in on your dishes in stunning 3D.' },
                { icon: QrCode, title: 'Instant QR Codes', desc: 'Automatically generate unique QR codes for every menu item.' },
                { icon: BarChart3, title: 'Scan Analytics', desc: 'Track which items are getting the most attention from customers.' },
                { icon: Smartphone, title: 'Mobile Optimized', desc: 'A native-app-like experience right in the mobile browser.' },
              ].map((feature, i) => (
                <Card key={i} className="border-none shadow-none bg-slate-50 dark:bg-slate-800/50">
                  <CardHeader>
                    <div className="h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-4 text-indigo-600 dark:text-indigo-400">
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription className="text-base mt-2">{feature.desc}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-24 bg-slate-50 dark:bg-slate-950">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, transparent pricing</h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">Choose the plan that fits your restaurant's needs.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { name: 'Starter', price: '৳0', scans: '200', features: ['Up to 5 menu items', 'Basic 3D viewer', 'Standard support'] },
                { name: 'Pro', price: '৳3999', scans: '5,000', popular: true, features: ['Unlimited menu items', 'Advanced analytics', 'Priority support', 'Custom branding'] },
                { name: 'Enterprise', price: '৳6999', scans: 'Unlimited', features: ['Everything in Pro', 'API access', 'Dedicated account manager', 'SLA guarantee'] },
              ].map((plan, i) => (
                <Card key={i} className={cn("relative flex flex-col", plan.popular && "border-indigo-500 shadow-lg dark:border-indigo-500/50")}>
                  {plan.popular && (
                    <div className="absolute -top-4 left-0 right-0 flex justify-center">
                      <span className="bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Most Popular</span>
                    </div>
                  )}
                  <CardHeader className="text-center pb-2">
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="mt-4 flex items-baseline justify-center text-5xl font-extrabold">
                      {plan.price}
                      <span className="ml-1 text-xl font-medium text-slate-500 dark:text-slate-400">/mo</span>
                    </div>
                    <CardDescription className="mt-2 font-medium text-indigo-600 dark:text-indigo-400">
                      {plan.scans} scans included
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 pt-6">
                    <ul className="space-y-4">
                      {plan.features.map((feature, j) => (
                        <li key={j} className="flex items-start">
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mr-3" />
                          <span className="text-slate-600 dark:text-slate-300">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" variant={plan.popular ? 'default' : 'outline'}>
                      Get Started
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>
        {/* FAQ Section */}
        <section id="faq" className="py-24 bg-white dark:bg-slate-900">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">Everything you need to know about the product and billing.</p>
            </div>
            
            <div className="space-y-6">
              {[
                { q: 'How do I create 3D models of my food?', a: 'You can use modern smartphones (like iPhone Pro models with LiDAR) or photogrammetry apps to scan your dishes. We also provide a network of professional 3D food photographers.' },
                { q: 'Do customers need to download an app?', a: 'No! The 3D viewer works directly in their mobile browser. They just scan the QR code and the 3D model loads instantly.' },
                { q: 'Can I change the menu items later?', a: 'Yes, you can update the 3D model, price, description, or ingredients at any time without needing to reprint the QR code.' },
                { q: 'What happens if I exceed my scan limit?', a: 'Your QR codes will still work, but customers will see a standard 2D menu instead of the 3D experience until your billing cycle resets or you upgrade your plan.' },
              ].map((faq, i) => (
                <div key={i} className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6">
                  <h3 className="text-xl font-bold mb-2">{faq.q}</h3>
                  <p className="text-slate-600 dark:text-slate-400">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-12">
        <div className="container mx-auto px-4 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center justify-center space-y-4">
          <p>© 2026 3D QR Menu. All rights reserved.</p>
          <Link to="/admin/login" className="text-slate-400 hover:text-indigo-500 transition-colors" title="Admin Portal">
            🔐
          </Link>
        </div>
      </footer>
    </div>
  );
}
