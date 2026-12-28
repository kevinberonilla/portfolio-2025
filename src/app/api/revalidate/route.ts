import { createHash, timingSafeEqual } from 'crypto';
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { PROJECTS_CACHE_VERSION } from '@/lib/constants';

function secretsMatch(received: string, expected: string) {
	const hash = (value: string) => createHash('sha256').update(value).digest();

	return timingSafeEqual(hash(received), hash(expected));
}

export async function POST(request: NextRequest) {
	const expectedSecret = process.env.CONTENTFUL_REVALIDATE_SECRET;

	if (!expectedSecret) {
		console.error('CONTENTFUL_REVALIDATE_SECRET is not set.');

		return NextResponse.json(
			{ message: 'Revalidation is not configured.' },
			{ status: 500 }
		);
	}

	const receivedSecret = request.headers.get('x-revalidate-secret') ?? '';

	if (!secretsMatch(receivedSecret, expectedSecret)) {
		return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
	}

	revalidateTag(String(PROJECTS_CACHE_VERSION));

	return NextResponse.json({ revalidated: true });
}
