
export interface FaqItem {
    question: string;
    answer: string;
}

export interface Testimonial {
    _id?: string;
    name: string;
    company: string;
    avatar: string;
    image: string;
    imageHint: string;
    focus?: readonly [number, number];
    quote: string;
    videoUrl?: string;
    audioUrl?: string;
    audioFileUrl?: string;
    audioMp3Url?: string;
    videoFileUrl?: string;
    durationSeconds?: number;
    roundVideo?: boolean;
    rating?: number;
}

export interface Brand {
    name: string;
    logo: string | null;
    hiddenInHero?: boolean;
}

export interface BlogPost {
    slug: string;
    title: string;
    description: string;
    date: string;
    author: string;
    image: string;
    imageHint: string;
    htmlContent?: string;
}

export interface GalleryImage {
    src: string;
    alt: string;
    hint: string;
    unoptimized?: boolean;
}

export interface Project {
    brand: string;
    oldImg: string;
    newImg: string;
    oldHint: string;
    newHint: string;
    galleryImages: GalleryImage[];
    hiddenInHero?: boolean;
}
