import { getAllBlogPosts, getBlogPostByIdOrSlug } from '@/lib/blog';
import { BLOG_POSTS } from '@/lib/blog-data';
import BlogPostClient from './blog-post-client';
import { Metadata } from 'next';

export const dynamicParams = true;
export const revalidate = 14400; // 4 hours

export async function generateStaticParams() {
    const posts = await getAllBlogPosts();
    return posts.map((post) => ({
        id: post.id,
    }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const post = await getBlogPostByIdOrSlug(id);
    if (!post) {
        return { 
            title: 'Post Not Found',
            robots: { index: false, follow: false }
        };
    }
    const title = (post as any).meta_title || post.title;
    const description = (post as any).meta_description || (post.excerpt ? (post.excerpt.length > 155 ? `${post.excerpt.slice(0, 152).trim()}...` : post.excerpt) : post.title);
    const canonicalUrl = (post as any).canonical_url || `https://dinanathandsons.com/blog/${(post as any).slug || post.id}`;
    const image = (post as any).og_image_url || post.image || 'https://dinanathandsons.com/placeholder.jpg';
    const keywords = (post as any).meta_keywords || undefined;
    const robots = (post as any).noindex ? { index: false, follow: false } : undefined;

    return {
        title,
        description,
        keywords,
        robots,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            title,
            description,
            type: 'article',
            url: canonicalUrl,
            images: [
                {
                    url: image,
                    alt: post.title,
                }
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [image],
        }
    };
}

export default async function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const post = await getBlogPostByIdOrSlug(id);
    const allPosts = await getAllBlogPosts();
    const relatedPosts = post
        ? allPosts.filter(p => p.id !== post.id && p.category === post.category).slice(0, 3)
        : [];

    const articleSchema = post ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": post.title,
        "image": [
            post.image || 'https://dinanathandsons.com/placeholder.jpg'
        ],
        "datePublished": post.date || "2026-06-25",
        "author": [{
            "@type": "Person",
            "name": post.author || "Dinanath & Sons",
            "url": "https://dinanathandsons.com/about"
        }],
        "publisher": {
            "@type": "Organization",
            "name": "Dinanath & Sons",
            "logo": {
                "@type": "ImageObject",
                "url": "https://dinanathandsons.com/icon.png"
            }
        },
        "description": post.excerpt
    } : null;

    const breadcrumbSchema = post ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://dinanathandsons.com"
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": "Blog",
                "item": "https://dinanathandsons.com/blog"
            },
            {
                "@type": "ListItem",
                "position": 3,
                "name": post.title,
                "item": `https://dinanathandsons.com/blog/${post.id}`
            }
        ]
    } : null;

    return (
        <>
            {articleSchema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
                />
            )}
            {breadcrumbSchema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
                />
            )}
            <BlogPostClient id={id} initialPost={post} initialRelatedPosts={relatedPosts} />
        </>
    );
}
