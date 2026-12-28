import Link from 'next/link';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { bgGradient, cn, getCtaButtons } from '@/lib/utils';

export default async function NotFound() {
	return (
		<div className="flex h-dvh flex-col">
			<Header buttons={getCtaButtons(true)} />
			<main
				className={cn(
					'flex grow items-center justify-center overflow-y-auto',
					bgGradient
				)}
			>
				<div className="flex flex-col items-center gap-6 p-8 text-center">
					<div aria-hidden className="text-6xl">
						😿
					</div>
					<h1 className="text-sm leading-relaxed">
						The content you&apos;re looking for could not be found.
					</h1>
					<Button asChild variant="outline">
						<Link href="/">Go Home</Link>
					</Button>
				</div>
			</main>
		</div>
	);
}
