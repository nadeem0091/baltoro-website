'use client'

import Image, { type ImageProps } from 'next/image'

import { cloudinaryLoader } from '@/lib/cloudinary/loader'

/**
 * next/image with the Cloudinary loader. The loader is a function, so it must be
 * attached on the client side: Server Components cannot pass functions down.
 */
export function CloudinaryImage({ alt, ...props }: Omit<ImageProps, 'loader'>) {
  return <Image {...props} alt={alt} loader={cloudinaryLoader} />
}
