
'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UserRound,
  MapPin,
  BriefcaseBusiness,
  Settings,
  ChevronLeft,
  Images,
} from 'lucide-react';

import { SiteHeader } from '@/components/site-header';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { SessionService } from '@/services/session.service';
import { useState } from 'react';
import { X, ChevronRight } from 'lucide-react';

export default function MyProfilePage() {
  const router = useRouter();
const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-profile'],
    queryFn: SessionService.current,
    retry: false,
  });

  if (isLoading) {
    return (
      <>
        <SiteHeader />
        <main className="shell py-20 text-center">
          Loading your profile...
        </main>
      </>
    );
  }

  if (isError || !data?.profile) {
    router.replace('/login');
    return null;
  }

  const p = data.profile;

  const profileImages = Array.isArray(p.images)
    ? p.images
        .map((item: { url?: string } | string) =>
          typeof item === 'string' ? item : item?.url
        )
        .filter((url): url is string => Boolean(url))
    : [];

  const photos = profileImages.length
    ? profileImages
    : p.image
      ? [p.image]
      : [];

  const details = [
    ['Gender', p.gender],
    ['Mobile number', p.phone],
    ['Email', p.email],
    ['Date of birth', p.dob],
    ['Time of birth', p.birthTime],
    ['Place of birth', p.birthPlace],
    ['Religion', p.religion],
    ['Caste', p.caste],
    ['Sub caste', p.subCaste],
    ['Mother tongue', p.motherTongue],
    ['Marital status', p.maritalStatus],
    ['Height', p.height],
    ['Weight', p.weight],
    ['Education', p.education],
    ['Qualification', p.qualification],
    ['Occupation', p.occupation],
    ['Company', p.company],
    ['Annual income', p.income],
    ['Current city', p.city],
    ['State', p.state],
    ['Country', p.country],
  ] as const;

  return (
    <>
      <SiteHeader />

      <main className="shell max-w-5xl py-8 sm:py-12">
        <Link
          href="/search"
          className="inline-flex items-center gap-2 text-sm font-bold text-green-700"
        >
          <ChevronLeft size={18} />
          Back to Discover
        </Link>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">MY ACCOUNT</p>
            <h1 className="mt-2 text-3xl font-extrabold text-green-950">
              My Profile
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Your personal and professional information.
            </p>
          </div>

          <Link href="/setup">
            <Button>
              <Settings size={17} />
              Edit Profile
            </Button>
          </Link>
        </div>

        <section className="card mt-7 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-green-100 bg-green-100">
              {photos[0] ? (
                <img
                  src={photos[0]}
                  alt={p.name || 'Profile photo'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-green-700">
                  <UserRound size={38} />
                </div>
              )}
            </div>

            <div>
              <h2 className="text-2xl font-extrabold text-green-950">
                {String(p.name || 'Your Name')}
              </h2>

              <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                <MapPin size={15} />
                {String(p.city || '')}, {String(p.state || '')}
              </p>

              <p className="mt-1 text-sm font-semibold text-green-700">
                {String(p.completion || 0)}% Profile completed
              </p>
            </div>
          </div>

          <div className="mt-6 h-2 overflow-hidden rounded-full bg-green-100">
            <div
              className="h-full rounded-full bg-green-600"
              style={{
                width: `${Math.min(Number(p.completion) || 0, 100)}%`,
              }}
            />
          </div>
        </section>

        {photos.length > 0 && (
          <section className="card mt-6 p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-green-950">
              <Images className="text-green-600" />
              My Photos ({photos.length}/4)
            </h2>

         <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
  {photos.map((photo, index) => (
    <button
      type="button"
      key={`${photo}-${index}`}
      onClick={() => setSelectedPhoto(photo)}
      className="group aspect-[3/4] cursor-zoom-in overflow-hidden rounded-xl bg-green-50"
    >
      <img
        src={photo}
        alt={`Profile photo ${index + 1}`}
        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
      />
    </button>
  ))}
</div>
          </section>
        )}

        <section className="card mt-6 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold text-green-950">
            <UserRound className="text-green-600" />
            Personal Information
          </h2>

          <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="border-b border-green-50 pb-3">
                <p className="text-xs font-semibold text-slate-400">
                  {label}
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {value ? String(value) : 'Not provided'}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="card mt-6 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold text-green-950">
            <BriefcaseBusiness className="text-green-600" />
            About Me
          </h2>

          <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-600">
            {String(p.about || 'No introduction added yet.')}
          </p>
        </section>

        <div className="mt-6 flex justify-end">
          <Link href="/setup">
            <Button>
              <Settings size={17} />
              Update My Profile
            </Button>
          </Link>
        </div>
      </main>
      {selectedPhoto && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
    onClick={() => setSelectedPhoto(null)}
  >
    <button
      type="button"
      onClick={() => setSelectedPhoto(null)}
      className="absolute right-5 top-5 rounded-full bg-white/20 p-3 text-white hover:bg-white/30"
    >
      <X size={25} />
    </button>

    <img
      src={selectedPhoto}
      alt="Full size profile photo"
      onClick={(event) => event.stopPropagation()}
      className="max-h-[90vh] max-w-full rounded-xl object-contain"
    />
  </div>
)}

      <Footer />
    </>
  );
}
