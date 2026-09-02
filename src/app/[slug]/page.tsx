import { notFound } from 'next/navigation';
import dbConnect from '../lib/db';
import User from '../lib/models/User';
import ClientPage from './ClientPage';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const normalizedSlug = slug.toLowerCase();
    await dbConnect();
    const user = await User.findOne({
        $or: [{ pageSlug: normalizedSlug }, { username: normalizedSlug }],
    }).lean();

    if (!user) {
        return {
            title: 'Creator not found',
            description: 'This creator page does not exist yet.',
        };
    }

    return {
        title: `${user.displayName || user.name} — Buy Me A Chai`,
        description: user.bio || `Support ${user.displayName || user.name} with chai and messages.`,
    };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const normalizedSlug = slug.toLowerCase();
    await dbConnect();

    const user = await User.findOne({
        $or: [{ pageSlug: normalizedSlug }, { username: normalizedSlug }],
    }).lean();

    if (!user) {
        notFound();
    }

    // Pass the user data to the Client Component
    return <ClientPage user={JSON.parse(JSON.stringify(user))} slug={slug} />;
}