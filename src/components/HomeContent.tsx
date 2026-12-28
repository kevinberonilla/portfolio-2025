'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import CallsToAction from '@/components/CallsToAction';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import ProjectGallery from '@/components/ProjectGallery';
import { bgGradient, cn, getCtaButtons } from '@/lib/utils';
import { Project } from '@/services/projects';

interface HomeContentProps {
	projects: Pick<Project, 'categories' | 'name' | 'slug' | 'thumbnailUrl'>[];
}

export default function HomeContent({ projects }: HomeContentProps) {
	const router = useRouter();
	const pathname = usePathname();
	const projectOpen = pathname.startsWith('/projects/');
	const { inView: ctaInView, ref: ctaRef } = useInView({
		fallbackInView: true,
		initialInView: true,
		threshold: 0.25,
	});
	const [projectGalleryLoaded, setProjectGalleryLoaded] = useState(false);
	const [projectGalleryEnabled, setProjectGalleryEnabled] = useState(false);
	const mainContainerRef = useRef<HTMLDivElement>(null);
	const previousPathnameRef = useRef(pathname);

	const handleAllThumbnailsLoaded = useCallback(() => {
		window.setTimeout(() => {
			setProjectGalleryLoaded(true);

			window.setTimeout(() => {
				setProjectGalleryEnabled(true);
			}, 800);
		}, 400);
	}, []);

	useEffect(() => {
		if (!projectOpen && previousPathnameRef.current !== pathname) {
			mainContainerRef.current
				?.querySelector<HTMLAnchorElement>(
					`a[href="${previousPathnameRef.current}"]`
				)
				?.focus({ preventScroll: true });
		}

		previousPathnameRef.current = pathname;
	}, [pathname, projectOpen]);

	// Handle legacy hash links
	useEffect(() => {
		const hash = window.location.hash;

		if (hash.startsWith('#!/')) {
			router.push(hash.replace('#!', 'projects'));
		}
	}, [router]);

	return (
		<div className="flex h-dvh flex-col">
			<Header
				buttons={getCtaButtons(true)}
				className="relative z-20"
				hideCtaButtons={
					(!projectGalleryEnabled || ctaInView) && !projectOpen
				}
				onLogoClick={
					!projectOpen
						? () =>
								mainContainerRef.current?.scrollTo({
									behavior: 'smooth',
									top: 0,
								})
						: () => router.back()
				}
			/>
			<div
				className="overflow-y-auto"
				inert={projectOpen}
				ref={mainContainerRef}
			>
				<main>
					<section
						className={cn(
							'invisible flex h-[36rem] items-center justify-center overflow-hidden transition-none duration-800 md:h-[42rem]',
							bgGradient,
							projectGalleryLoaded && 'visible'
						)}
					>
						<div
							className={cn(
								'flex max-w-xl scale-110 flex-col gap-6 p-8 transition-transform duration-800 ease-in-out',
								projectGalleryLoaded && 'scale-100'
							)}
						>
							<h1 className="font-serif text-3xl leading-tight font-normal md:text-4xl">
								<span
									className={cn(
										'mr-2.5 inline-block origin-bottom-right cursor-grab select-none md:mr-4',
										projectGalleryLoaded && 'animate-wave'
									)}
								>
									👋
								</span>
								My name is{' '}
								<span className="text-primary">
									Kevin Beronilla
								</span>{' '}
								and I create visual experiences.
							</h1>
							<p className="text-sm leading-relaxed">
								I&apos;m a full-stack software engineer with a
								focus on front-end development and a background
								in graphic design. Outside of work, you can find
								me tinkering on cars, playing online games, or
								lounging with my cats.
							</p>
							<p className="text-sm leading-relaxed">
								If you&apos;re interested in learning more about
								what I can build for you, check out the
								resources and sample projects below.
							</p>
							<CallsToAction
								buttons={getCtaButtons()}
								disabled={projectOpen}
								ref={ctaRef}
							/>
						</div>
					</section>
					<section>
						<ProjectGallery
							className={cn(
								'pointer-events-none relative z-10 -mt-[36rem] transition-all duration-800 md:-mt-[42rem]',
								projectGalleryLoaded && 'mt-0 md:mt-0',
								projectGalleryEnabled && 'pointer-events-auto'
							)}
							disabled={projectOpen}
							loaded={projectGalleryLoaded}
							onAllThumbnailsLoaded={handleAllThumbnailsLoaded}
							projects={projects}
						/>
					</section>
				</main>
				<Footer />
			</div>
		</div>
	);
}
