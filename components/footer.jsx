import React from 'react'
import Script from 'next/script';
import { Icon } from '@iconify-icon/react';
import Link from 'next/link';

const footer = () => {
  return (

    <>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Buy Me A Chai — Support Your Favorite Creators</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap"
        rel="stylesheet"
      />
      <style>
        {`
            html {
              scroll-behavior: smooth;
            }
            body {
              font-family: 'Poppins', sans-serif;
            }
            .steam {
              animation: rise 3s ease-in-out infinite;
            }
            .steam-delay-1 {
              animation-delay: 0.5s;
            }
            .steam-delay-2 {
              animation-delay: 1s;
            }
            @keyframes rise {
              0% {
                transform: translateY(0) scaleX(1);
                opacity: 0.6;
              }
              50% {
                transform: translateY(-20px) scaleX(1.2);
                opacity: 0.3;
              }
              100% {
                transform: translateY(-40px) scaleX(1.5);
                opacity: 0;
              }
            }
            .floating {
              animation: float 6s ease-in-out infinite;
            }
            @keyframes float {
              0%, 100% {
                transform: translateY(0px);
              }
              50% {
                transform: translateY(-20px);
              }
            }
            .grain-overlay {
              background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
              opacity: 0.03;
              pointer-events: none;
            }
          `}
      </style>

      {/* Footer */}
      <footer className="bg-white border-t border-chai-200/50 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12 mb-10 md:mb-12">
            {/* Brand */}
            <div className="lg:col-span-1">
              <Link href="#" id="footer-logo" className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-chai-300 flex items-center justify-center">
                  <iconify-icon icon="lucide:coffee" className="text-white text-xl"></iconify-icon>
                </div>
                <span className="font-bold text-xl text-chai-800">Buy Me A Chai</span>
              </Link>
              <p className="text-sm text-chai-600 leading-relaxed">
                The warmest way for creators to receive support from their fans. One chai at a
                time.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold text-chai-900 mb-4">Product</h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="#features"
                    id="footer-features"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    href="#preview"
                    id="footer-pricing"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Preview
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon?page=integrations"
                    id="footer-integrations"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Integrations
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon?page=api"
                    id="footer-api"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    API
                  </Link>
                </li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="font-semibold text-chai-900 mb-4">Resources</h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/coming-soon?page=blog"
                    id="footer-blog"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon?page=guides"
                    id="footer-guides"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Creator Guides
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon?page=help"
                    id="footer-help"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon?page=community"
                    id="footer-community"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Community
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold text-chai-900 mb-4">Company</h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/coming-soon?page=about"
                    id="footer-about"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon?page=careers"
                    id="footer-careers"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Careers
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon?page=privacy"
                    id="footer-privacy"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon?page=terms"
                    id="footer-terms"
                    className="text-sm text-chai-600 hover:text-chai-400 transition-colors"
                  >
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-chai-200/50 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-chai-500">
              © 2024 Buy Me A Chai. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link
                href="#"
                id="footer-twitter"
                className="w-10 h-10 rounded-full bg-chai-100 flex items-center justify-center hover:bg-chai-200 transition-colors"
              >
                <iconify-icon icon="lucide:twitter" className="text-chai-600"></iconify-icon>
              </Link>
              <Link
                href="#"
                id="footer-instagram"
                className="w-10 h-10 rounded-full bg-chai-100 flex items-center justify-center hover:bg-chai-200 transition-colors"
              >
                <iconify-icon icon="lucide:instagram" className="text-chai-600"></iconify-icon>
              </Link>
              <Link
                href="#"
                id="footer-github"
                className="w-10 h-10 rounded-full bg-chai-100 flex items-center justify-center hover:bg-chai-200 transition-colors"
              >
                <iconify-icon icon="lucide:github" className="text-chai-600"></iconify-icon>
              </Link>
              <Link
                href="#"
                id="footer-youtube"
                className="w-10 h-10 rounded-full bg-chai-100 flex items-center justify-center hover:bg-chai-200 transition-colors"
              >
                <iconify-icon icon="lucide:youtube" className="text-chai-600"></iconify-icon>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
    )
}

export default footer