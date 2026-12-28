import HomeContent from '@/components/HomeContent';
import { getProjects } from '@/services/projects';

export default async function HomeServerComponent() {
	const { data, error } = await getProjects({
		select: 'fields.categories,fields.name,fields.slug,fields.thumbnail',
	});

	if (error || !data) {
		throw error ?? new Error('No project data was returned.');
	}

	const { projects } = data;

	return <HomeContent projects={projects} />;
}
