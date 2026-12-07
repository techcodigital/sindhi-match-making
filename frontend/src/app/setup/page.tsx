// 'use client';
// import { apiClient } from '@/services/api-client';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
// import { useRouter } from 'next/navigation';
// import { useEffect, useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { z } from 'zod';
// import { SiteHeader } from '@/components/site-header';
// import { Button } from '@/components/ui/button';
// import { ProfileService } from '@/services/profile.service';
// import { SessionService } from '@/services/session.service';

// const schema = z.object({
//   name: z.string().min(2, 'Please enter your full name'),
//   gender: z.enum(['Woman', 'Man']),
//   phone: z.string().min(1),
//   email: z.string().email('Enter a valid email'),
//   dob: z.string().min(1),
//   birthTime: z.string().min(1),
//   birthPlace: z.string().min(2),
//   religion: z.string().min(2),
//   caste: z.string().min(2),
//   subCaste: z.string(),
//   motherTongue: z.string().min(2),
//   maritalStatus: z.string().min(2),
//   height: z.string().min(2),
//   weight: z.string(),
//   education: z.string().min(2),
//   qualification: z.string().min(2),
//   occupation: z.string().min(2),
//   company: z.string(),
//   income: z.string().min(2),
//   city: z.string().min(2),
//   state: z.string().min(2),
//   country: z.string().min(2),
//   about: z
//     .string()
//     .min(30, 'Tell us a little more (at least 30 characters).'),
// });
// type Form = z.infer<typeof schema>;
// const steps: { title: string; fields: (keyof Form)[] }[] = [
//   { title: 'Basics', fields: ['name', 'gender', 'phone', 'email'] },
//   {
//     title: 'Birth & background',
//     fields: [
//       'dob',
//       'birthTime',
//       'birthPlace',
//       'religion',
//       'caste',
//       'subCaste',
//       'motherTongue',
//       'maritalStatus',
//     ],
//   },
//   {
//     title: 'Work & education',
//     fields: [
//       'height',
//       'weight',
//       'education',
//       'qualification',
//       'occupation',
//       'company',
//       'income',
//     ],
//   },
//   { title: 'Your story', fields: ['city', 'state', 'country', 'about'] },
// ];
// const labels: Record<keyof Form, string> = {
//   name: 'Full name',
//   gender: 'Gender',
//   phone: 'Mobile number',
//   email: 'Email address',
//   dob: 'Date of birth',
//   birthTime: 'Time of birth',
//   birthPlace: 'Place of birth',
//   religion: 'Religion',
//   caste: 'Caste',
//   subCaste: 'Sub caste',
//   motherTongue: 'Mother tongue',
//   maritalStatus: 'Marital status',
//   height: 'Height',
//   weight: 'Weight',
//   education: 'Education',
//   qualification: 'Highest qualification',
//   occupation: 'Occupation',
//   company: 'Company',
//   income: 'Annual income',
//   city: 'Current city',
//   state: 'State',
//   country: 'Country',
//   about: 'About me',
// };
// const initialValues: Form = {
//   name: '',
//   gender: 'Woman',
//   phone: '',
//   email: '',
//   dob: '',
//   birthTime: '',
//   birthPlace: '',
//   religion: 'Hindu',
//   caste: 'Sindhi',
//   subCaste: '',
//   motherTongue: 'Sindhi',
//   maritalStatus: 'Never married',
//   height: '',
//   weight: '',
//   education: '',
//   qualification: '',
//   occupation: '',
//   company: '',
//   income: '',
//   city: '',
//   state: '',
//   country: 'India',
//   about: '',
// };

// export default function Setup() {
//   const [selectedImage, setSelectedImage] = useState<File | null>(null);
// const [imagePreview, setImagePreview] = useState('');
// const [uploadingImage, setUploadingImage] = useState(false);
// const [imageError, setImageError] = useState('');
//   const [step, setStep] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const router = useRouter();
//   const {
//     register,
//     trigger,
//     reset,
//     getValues,
//     formState: { errors, isSubmitting },
//   } = useForm<Form>({
//     resolver: zodResolver(schema),
//     mode: 'onTouched',
//     defaultValues: initialValues,
//   });

//   useEffect(() => {
//     SessionService.current()
//       .then(({ user, profile }) => {
//         if (profile) {
//           setImagePreview(profile.image || '');
//           const saved = profile as Partial<Form>;
//           reset({
//             ...initialValues,
//             ...saved,
//             phone: String(saved.phone || user.phone || ''),
//           });
//         } else {
//           reset({ ...initialValues, phone: user.phone || '' });
//         }
//       })
//       .catch(() => router.replace('/login'))
//       .finally(() => setLoading(false));
//   }, [reset, router]);

//   const next = async () => {
//     if (await trigger(steps[step].fields)) {
//       setStep((current) => Math.min(current + 1, steps.length - 1));
//     }
//   };

// // const finish = async () => {
// //   if (await trigger(steps[3].fields)) {
// //     await ProfileService.save(getValues());
// //     router.replace('/search');
// //   }
// // };

// const finish = async () => {
//   if (!(await trigger(steps[3].fields))) return;

//   try {
//     setImageError('');
//     await ProfileService.save(getValues());

//     if (selectedImage) {
//       setUploadingImage(true);

//       const reader = new FileReader();

//       const imageData = await new Promise<string>((resolve, reject) => {
//         reader.onload = () => resolve(reader.result as string);
//         reader.onerror = () => reject(new Error('Image could not be read.'));
//         reader.readAsDataURL(selectedImage);
//       });

//       await apiClient.post('/upload/profile-image', {
//         image: imageData,
//       });
//     }

//     router.replace('/search');
//   } catch (error) {
//     console.error('Profile save error:', error);
//     setImageError('Profile save or photo upload failed. Please try again.');
//   } finally {
//     setUploadingImage(false);
//   }
// };

//   if (loading) {
//     return (
//       <>
//         <SiteHeader />
//         <main className="shell py-20 text-center text-slate-600">
//           Loading your profile…
//         </main>
//       </>
//     );
//   }

//   return (
//     <>
//       <SiteHeader />
//       <main className="shell max-w-3xl py-8 sm:py-12">
//         <p className="eyebrow">Your profile</p>
//         <h1 className="mt-2 text-3xl font-extrabold text-green-950">
//           Make your introduction feel like you.
//         </h1>

//         <div className="mt-7 flex gap-1">
//           {steps.map((item, index) => (
//             <div key={item.title} className="flex-1">
//               <div
//                 className={`h-1.5 rounded-full ${
//                   index <= step ? 'bg-green-600' : 'bg-green-100'
//                 }`}
//               />
//               <p
//                 className={`mt-2 hidden text-xs font-bold sm:block ${
//                   index === step ? 'text-green-700' : 'text-slate-400'
//                 }`}
//               >
//                 {index + 1}. {item.title}
//               </p>
//             </div>
//           ))}
//         </div>

//         <section className="card mt-7 p-5 sm:p-8">
//           <div className="flex items-center gap-3">
//             <span className="grid h-9 w-9 place-items-center rounded-full bg-green-100 font-bold text-green-700">
//               {step + 1}
//             </span>
//             <h2 className="text-xl font-extrabold">{steps[step].title}</h2>
//           </div>
//           <div className="mt-6 flex flex-col items-center gap-3">
//   <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-green-100 bg-green-50">
//     {imagePreview ? (
//       <img
//         src={imagePreview}
//         alt="Profile preview"
//         className="h-full w-full object-cover"
//       />
//     ) : (
//       <div className="flex h-full items-center justify-center text-sm text-green-700">
//         No Photo
//       </div>
//     )}
//   </div>

//   <label className="cursor-pointer rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white hover:bg-green-800">
//     {selectedImage ? 'Change Photo' : 'Upload Profile Photo'}

//     <input
//       type="file"
//       accept="image/jpeg,image/png,image/webp"
//       className="hidden"
//       onChange={(event) => {
//         const file = event.target.files?.[0];

//         if (!file) return;

//         if (file.size > 6 * 1024 * 1024) {
//           setImageError('Photo must be smaller than 6 MB.');
//           event.target.value = '';
//           return;
//         }

//         setImageError('');
//         setSelectedImage(file);
//         setImagePreview(URL.createObjectURL(file));
//       }}
//     />
//   </label>

//   <p className="text-xs text-slate-500">
//     JPG, PNG or WebP - Maximum 6 MB
//   </p>

//   {imageError && (
//     <p className="text-sm text-red-600">{imageError}</p>
//   )}
// </div>

//           <div className="mt-6 grid gap-4 sm:grid-cols-2">
//             {steps[step].fields.map((field) =>
//               field === 'about' ? (
//                 <label className="label sm:col-span-2" key={field}>
//                   {labels[field]}
//                   <textarea
//                     {...register(field)}
//                     className="field min-h-32 py-3"
//                     placeholder="A few words about your personality, interests and hopes…"
//                   />
//                   {errors[field] && (
//                     <span className="mt-1 block text-xs text-red-600">
//                       {errors[field]?.message}
//                     </span>
//                   )}
//                 </label>
//               ) : (
//                 <label className="label" key={field}>
//                   {labels[field]}
//                   {field === 'gender' ? (
//                     <select {...register(field)} className="field">
//                       <option value="Woman">Woman</option>
//                       <option value="Man">Man</option>
//                     </select>
//                   ) : field === 'maritalStatus' ? (
//                     <select {...register(field)} className="field">
//                       <option value="Never married">Never married</option>
//                       <option value="Previously married">
//                         Previously married
//                       </option>
//                     </select>
//                   ) : (
//                     <input
//                       {...register(field)}
//                       type={
//                         field === 'email'
//                           ? 'email'
//                           : field === 'dob'
//                             ? 'date'
//                             : field === 'birthTime'
//                               ? 'time'
//                               : 'text'
//                       }
//                       className="field"
//                       placeholder={labels[field]}
//                     />
//                   )}
//                   {errors[field] && (
//                     <span className="mt-1 block text-xs text-red-600">
//                       {errors[field]?.message}
//                     </span>
//                   )}
//                 </label>
//               ),
//             )}
//           </div>

//           <div className="mt-8 flex justify-between gap-3">
//             {step > 0 ? (
//               <Button
//                 type="button"
//                 variant="ghost"
//                 onClick={() => setStep((current) => current - 1)}
//               >
//                 <ChevronLeft size={17} />
//                 Previous
//               </Button>
//             ) : (
//               <span />
//             )}

//             {/* {step < steps.length - 1 ? (
//               <Button type="button" onClick={next}>
//                 Continue
//                 <ChevronRight size={17} />
//               </Button>
//             ) : (
//               <Button type="button" onClick={finish} disabled={isSubmitting}>
//                 {isSubmitting ? (
//                   'Saving…'
//                 ) : (
//                   <>
//                     Save profile
//                     <Check size={17} />
//                   </>
//                 )}
//               </Button>
//             )} */}
//             {step < steps.length - 1 ? (
//   <Button type="button" onClick={next}>
//     Continue
//     <ChevronRight size={17} />
//   </Button>
// ) : (
//   <Button
//     type="button"
//     onClick={finish}
//     disabled={isSubmitting || uploadingImage}
//   >
//     {isSubmitting || uploadingImage ? (
//       'Saving…'
//     ) : (
//       <>
//         Save profile
//         <Check size={17} />
//       </>
//     )}
//   </Button>
// )}
//           </div>
//         </section>
//       </main>
//     </>
//   );
// }


'use client';
import { apiClient } from '@/services/api-client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { ProfileService } from '@/services/profile.service';
import { SessionService } from '@/services/session.service';

const schema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  gender: z.enum(['Woman', 'Man']),
  phone: z.string().min(1),
  email: z.string().email('Enter a valid email'),
  dob: z.string().min(1),
  birthTime: z.string().min(1),
  birthPlace: z.string().min(2),
  religion: z.string().min(2),
  caste: z.string().min(2),
  subCaste: z.string(),
  motherTongue: z.string().min(2),
  maritalStatus: z.string().min(2),
  height: z.string().min(2),
  weight: z.string(),
  education: z.string().min(2),
  qualification: z.string().min(2),
  occupation: z.string().min(2),
  company: z.string(),
  income: z.string().min(2),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2),
  about: z
    .string()
    .min(30, 'Tell us a little more (at least 30 characters).'),
});
type Form = z.infer<typeof schema>;
const steps: { title: string; fields: (keyof Form)[] }[] = [
  { title: 'Basics', fields: ['name', 'gender', 'phone', 'email'] },
  {
    title: 'Birth & background',
    fields: [
      'dob',
      'birthTime',
      'birthPlace',
      'religion',
      'caste',
      'subCaste',
      'motherTongue',
      'maritalStatus',
    ],
  },
  {
    title: 'Work & education',
    fields: [
      'height',
      'weight',
      'education',
      'qualification',
      'occupation',
      'company',
      'income',
    ],
  },
  { title: 'Your story', fields: ['city', 'state', 'country', 'about'] },
];
const labels: Record<keyof Form, string> = {
  name: 'Full name',
  gender: 'Gender',
  phone: 'Mobile number',
  email: 'Email address',
  dob: 'Date of birth',
  birthTime: 'Time of birth',
  birthPlace: 'Place of birth',
  religion: 'Religion',
  caste: 'Caste',
  subCaste: 'Sub caste',
  motherTongue: 'Mother tongue',
  maritalStatus: 'Marital status',
  height: 'Height',
  weight: 'Weight',
  education: 'Education',
  qualification: 'Highest qualification',
  occupation: 'Occupation',
  company: 'Company',
  income: 'Annual income',
  city: 'Current city',
  state: 'State',
  country: 'Country',
  about: 'About me',
};
const initialValues: Form = {
  name: '',
  gender: 'Woman',
  phone: '',
  email: '',
  dob: '',
  birthTime: '',
  birthPlace: '',
  religion: 'Hindu',
  caste: 'Sindhi',
  subCaste: '',
  motherTongue: 'Sindhi',
  maritalStatus: 'Never married',
  height: '',
  weight: '',
  education: '',
  qualification: '',
  occupation: '',
  company: '',
  income: '',
  city: '',
  state: '',
  country: 'India',
  about: '',
};


type ExistingPhoto = { url: string; publicId: string; kind: 'existing' };
type NewPhoto = { file: File; preview: string; kind: 'new' };
type ProfilePhoto = ExistingPhoto | NewPhoto;

const MAX_PHOTOS = 4;
const MAX_FILE_SIZE = 6 * 1024 * 1024;

async function compressPhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Image compression is not supported.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => result ? resolve(result) : reject(new Error('Image compression failed.')),
      'image/webp',
      0.8,
    );
  });

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Image could not be read.'));
    reader.readAsDataURL(blob);
  });
}

export default function Setup() {
  const [photos, setPhotos] = useState<ProfilePhoto[]>([]);
  const [photosChanged, setPhotosChanged] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState('');
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const {
    register,
    trigger,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: initialValues,
  });

  useEffect(() => {
    SessionService.current()
      .then(({ user, profile }) => {
        if (profile) {
          const savedPhotos = Array.isArray(profile.images)
            ? profile.images
            : profile.image
              ? [{ url: profile.image, publicId: profile.imagePublicId || '' }]
              : [];

          setPhotos(
            savedPhotos
              .filter((photo: any) => typeof photo?.url === 'string')
              .slice(0, MAX_PHOTOS)
              .map((photo: any) => ({
                kind: 'existing' as const,
                url: photo.url,
                publicId: photo.publicId || '',
              })),
          );
          const saved = profile as Partial<Form>;
          reset({
            ...initialValues,
            ...saved,
            phone: String(saved.phone || user.phone || ''),
          });
        } else {
          reset({ ...initialValues, phone: user.phone || '' });
        }
      })
      .catch(() => router.replace('/login'))
      .finally(() => setLoading(false));
  }, [reset, router]);

  const next = async () => {
    if (await trigger(steps[step].fields)) {
      setStep((current) => Math.min(current + 1, steps.length - 1));
    }
  };

  const finish = async () => {
    if (!(await trigger(steps[3].fields))) return;

    try {
      setImageError('');
      setUploadingImage(true);
      await ProfileService.save(getValues());

      const newPhotos = photos.filter(
        (photo): photo is NewPhoto => photo.kind === 'new',
      );
      const keepPublicIds = photos
        .filter((photo): photo is ExistingPhoto => photo.kind === 'existing')
        .map((photo) => photo.publicId)
        .filter(Boolean);

      if (photosChanged) {
        const compressedImages = await Promise.all(
          newPhotos.map((photo) => compressPhoto(photo.file)),
        );

        await apiClient.post('/upload/profile-images', {
          images: compressedImages,
          keepPublicIds,
        });
      }

      router.replace('/search');
    } catch (error) {
      console.error('Profile save error:', error);
      setImageError('Profile save or photo upload failed. Please try again.');
    } finally {
      setUploadingImage(false);
    }
  };

  const addPhotos = (files: FileList | null) => {
    if (!files?.length) return;
    const incoming = Array.from(files);
    const availableSlots = MAX_PHOTOS - photos.length;

    if (availableSlots <= 0) {
      setImageError('You can upload a maximum of 4 photos.');
      return;
    }

    const validFiles = incoming.slice(0, availableSlots).filter((file) => {
      if (!file.type.startsWith('image/')) {
        setImageError('Please select a valid image.');
        return false;
      }
      if (file.size > MAX_FILE_SIZE) {
        setImageError('Each photo must be smaller than 6 MB.');
        return false;
      }
      return true;
    });

    setPhotosChanged(true);
    setPhotos((current) => [
      ...current,
      ...validFiles.map((file) => ({
        kind: 'new' as const,
        file,
        preview: URL.createObjectURL(file),
      })),
    ]);
    setImageError('');
  };

  const removePhoto = (index: number) => {
    setPhotosChanged(true);
    setPhotos((current) => {
      const photo = current[index];
      if (photo?.kind === 'new') URL.revokeObjectURL(photo.preview);
      return current.filter((_, photoIndex) => photoIndex !== index);
    });
  };

  if (loading) {
    return (
      <>
        <SiteHeader />
        <main className="shell py-20 text-center text-slate-600">
          Loading your profile…
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="shell max-w-3xl py-8 sm:py-12">
        <p className="eyebrow">Your profile</p>
        <h1 className="mt-2 text-3xl font-extrabold text-green-950">
          Make your introduction feel like you.
        </h1>

        <div className="mt-7 flex gap-1">
          {steps.map((item, index) => (
            <div key={item.title} className="flex-1">
              <div
                className={`h-1.5 rounded-full ${
                  index <= step ? 'bg-green-600' : 'bg-green-100'
                }`}
              />
              <p
                className={`mt-2 hidden text-xs font-bold sm:block ${
                  index === step ? 'text-green-700' : 'text-slate-400'
                }`}
              >
                {index + 1}. {item.title}
              </p>
            </div>
          ))}
        </div>

        <section className="card mt-7 p-5 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-green-100 font-bold text-green-700">
              {step + 1}
            </span>
            <h2 className="text-xl font-extrabold">{steps[step].title}</h2>
          </div>
          <div className="mt-6 space-y-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photos.map((photo, index) => {
                const src = photo.kind === 'existing' ? photo.url : photo.preview;
                return (
                  <div key={`${photo.kind}-${index}`} className="relative aspect-square overflow-hidden rounded-xl border border-green-100 bg-green-50">
                    <img
                      src={src}
                      alt={`Profile photo ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      aria-label={`Remove photo ${index + 1}`}
                      className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-black/70 text-lg text-white"
                    >
                      ×
                    </button>
                    <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-xs text-white">
                      Photo {index + 1}
                    </span>
                  </div>
                );
              })}

              {photos.length < MAX_PHOTOS && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-green-300 bg-green-50 text-center text-sm font-semibold text-green-800 hover:bg-green-100">
                  <span className="text-3xl leading-none">+</span>
                  Add photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(event) => {
                      addPhotos(event.target.files);
                      event.target.value = '';
                    }}
                  />
                </label>
              )}
            </div>

            <p className="text-xs text-slate-500">
              Add up to 4 photos. JPG, PNG or WebP - maximum 6 MB each. Photos are automatically compressed before upload.
            </p>

            {imageError && <p className="text-sm text-red-600">{imageError}</p>}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {steps[step].fields.map((field) =>
              field === 'about' ? (
                <label className="label sm:col-span-2" key={field}>
                  {labels[field]}
                  <textarea
                    {...register(field)}
                    className="field min-h-32 py-3"
                    placeholder="A few words about your personality, interests and hopes…"
                  />
                  {errors[field] && (
                    <span className="mt-1 block text-xs text-red-600">
                      {errors[field]?.message}
                    </span>
                  )}
                </label>
              ) : (
                <label className="label" key={field}>
                  {labels[field]}
                  {field === 'gender' ? (
                    <select {...register(field)} className="field">
                      <option value="Woman">Woman</option>
                      <option value="Man">Man</option>
                    </select>
                  ) : field === 'maritalStatus' ? (
                    <select {...register(field)} className="field">
                      <option value="Never married">Never married</option>
                      <option value="Previously married">
                        Previously married
                      </option>
                    </select>
                  ) : (
                    <input
                      {...register(field)}
                      type={
                        field === 'email'
                          ? 'email'
                          : field === 'dob'
                            ? 'date'
                            : field === 'birthTime'
                              ? 'time'
                              : 'text'
                      }
                      className="field"
                      placeholder={labels[field]}
                    />
                  )}
                  {errors[field] && (
                    <span className="mt-1 block text-xs text-red-600">
                      {errors[field]?.message}
                    </span>
                  )}
                </label>
              ),
            )}
          </div>

          <div className="mt-8 flex justify-between gap-3">
            {step > 0 ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep((current) => current - 1)}
              >
                <ChevronLeft size={17} />
                Previous
              </Button>
            ) : (
              <span />
            )}

            {/* {step < steps.length - 1 ? (
              <Button type="button" onClick={next}>
                Continue
                <ChevronRight size={17} />
              </Button>
            ) : (
              <Button type="button" onClick={finish} disabled={isSubmitting}>
                {isSubmitting ? (
                  'Saving…'
                ) : (
                  <>
                    Save profile
                    <Check size={17} />
                  </>
                )}
              </Button>
            )} */}
            {step < steps.length - 1 ? (
  <Button type="button" onClick={next}>
    Continue
    <ChevronRight size={17} />
  </Button>
) : (
  <Button
    type="button"
    onClick={finish}
    disabled={isSubmitting || uploadingImage}
  >
    {isSubmitting || uploadingImage ? (
      'Saving…'
    ) : (
      <>
        Save profile
        <Check size={17} />
      </>
    )}
  </Button>
)}
          </div>
        </section>
      </main>
    </>
  );
}
