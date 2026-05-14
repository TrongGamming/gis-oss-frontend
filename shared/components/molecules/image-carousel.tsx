import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/shared/components/atoms/carousel';
import Image from 'next/image';

export function ImageCarousel({ listIamges }: { listIamges: string[] }) {
  const validImages = listIamges.filter((src) => src.trim() !== '');

  if (validImages.length === 0) {
    return null;
  }

  return (
    <Carousel className="w-full">
      <CarouselContent className=" w-full ">
        {validImages.map((src, index) => (
          <CarouselItem key={index}>
            <div className="p-1">
              <Image
                width={800}
                height={600}
                src={src}
                style={{
                  width: '100%',
                  height: 'auto',
                }}
                alt={`Image ${index + 1}`}
                className="w-full h-auto rounded-md object-cover"
              />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
