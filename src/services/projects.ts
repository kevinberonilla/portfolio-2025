import { PROJECTS_CACHE_VERSION } from '@/lib/constants';

interface Asset {
	fields: {
		description?: string;
		file: { url: string };
	};
	sys: { id: string };
}

interface ProjectEntry {
	fields: ProjectFields;
}

interface ProjectFields {
	appExchangeListing?: string;
	categories: string[];
	contributions: string;
	endYear?: number;
	endYearOrder?: number;
	githubRepository?: string;
	images?: Pick<Asset, 'sys'>[];
	liveSite?: string;
	name: string;
	owner: string;
	recognition?: string;
	slug: string;
	startYear?: number;
	thumbnail: Pick<Asset, 'sys'>;
	videos?: string[];
}

export interface ProjectImage {
	alt: string;
	url: string;
}

export type Project = ProjectFields & {
	carouselImages: ProjectImage[];
	thumbnailUrl: string;
};

interface GetProjectsResults {
	data: {
		projects: Project[];
	} | null;
	error: unknown;
	success: boolean;
}

interface GetProjectsParams {
	order?: string;
	select?: string;
	slug?: string;
}

function buildProjects(projects: ProjectEntry[], assets: Asset[]): Project[] {
	const formattedProjects: Project[] = [];

	projects.forEach((project) => {
		const imageAssets = (project.fields.images ?? [])
			.map((image) =>
				assets.find((asset) => asset.sys.id === image.sys.id)
			)
			.filter((asset) => !!asset?.fields.file?.url) as Asset[];
		const carouselImages = imageAssets.map((asset, assetIndex) => ({
			alt:
				asset.fields.description ||
				`${project.fields.name}, image ${assetIndex + 1} of ${imageAssets.length}`,
			url: `https:${asset.fields.file.url}`,
		}));

		const thumbnailAsset = assets.find(
			(asset) => asset.sys.id === project.fields.thumbnail.sys.id
		);
		const thumbnailUrl =
			typeof thumbnailAsset?.fields.file?.url === 'string'
				? `https:${thumbnailAsset.fields.file.url}`
				: '';

		formattedProjects.push({
			carouselImages,
			thumbnailUrl,
			...project.fields,
		});
	});

	return formattedProjects;
}

export async function getProjects({
	order,
	select,
	slug,
}: GetProjectsParams = {}): Promise<GetProjectsResults> {
	try {
		const projectsHeaders = new Headers({
			Authorization: 'Bearer ' + process.env.CONTENTFUL_ACCESS_TOKEN,
		});
		const requestOptions = {
			headers: projectsHeaders,
			method: 'GET',
			next: { revalidate: 3600, tags: [String(PROJECTS_CACHE_VERSION)] },
			redirect: 'follow' as RequestRedirect,
		};
		const params = new URLSearchParams({
			content_type: 'project',
			order:
				order ||
				'-fields.endYear,fields.endYearOrder,-fields.startYear,-sys.createdAt',
			...(select && { select }),
			...(slug && { 'fields.slug': slug }),
		});
		const response = await fetch(
			`https://cdn.contentful.com/spaces/${process.env.CONTENTFUL_SPACE_ID}/entries?${params.toString()}`,
			requestOptions
		);

		if (!response.ok) {
			throw new Error(
				`Contentful request failed with status ${response.status}.`
			);
		}

		const responseJson = await response.json();
		const projects = buildProjects(
			responseJson.items,
			responseJson.includes?.Asset ?? []
		);

		return {
			data: { projects },
			error: null,
			success: true,
		};
	} catch (error) {
		return {
			data: null,
			error: error,
			success: false,
		};
	}
}
