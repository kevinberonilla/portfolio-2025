import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

const contentSecurityPolicy = [
	"default-src 'self'",
	`script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ''}`,
	"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
	"font-src 'self' https://fonts.gstatic.com",
	"img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
	"connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
	'frame-src https://player.vimeo.com',
	"object-src 'none'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
	devIndicators: false,
	headers: async () => [
		{
			headers: [
				{ key: 'X-Content-Type-Options', value: 'nosniff' },
				{
					key: 'Referrer-Policy',
					value: 'strict-origin-when-cross-origin',
				},
			],
			source: '/:path*',
		},
		{
			headers: [
				{
					key: 'Content-Security-Policy',
					value: contentSecurityPolicy,
				},
			],
			source: '/((?!downloads/).*)',
		},
	],
	images: {
		remotePatterns: [
			{
				hostname: 'images.ctfassets.net',
				pathname: `/${process.env.CONTENTFUL_SPACE_ID}/**`,
				protocol: 'https',
			},
		],
	},
	redirects: async () => [
		{
			destination: '/projects/:slug',
			permanent: true,
			source: '/project/:slug',
		},
	],
};

export default nextConfig;
