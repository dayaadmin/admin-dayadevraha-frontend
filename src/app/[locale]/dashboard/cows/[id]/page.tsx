'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm, SubmitHandler, Controller } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useCowStore } from '@/store/cowStore';
import { useParams, useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import Image from 'next/image';
import { X } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';

import Bull from '@/assets/bull.png';
import Calf from '@/assets/calf.png';
import Cow from '@/assets/cow.png';
import specialCare from '@/assets/special-care.png';
import Adopt from '@/assets/adopt.png';

interface CowFormValues {
  name: string;
  description?: string;
  calf: boolean;
  gender?: 'Male' | 'Female';
  adoptionStatus: boolean;
  specialCare: boolean;
  images?: File[]; // incoming new image files
  photos?: string[]; // keep/modify already uploaded photos
}

// Dropzone component for file upload.
const DropzoneField = ({ onChange }: { onChange: (files: File[]) => void }) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      onChange(acceptedFiles);
    },
    [onChange],
  );

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } =
    useDropzone({
      onDrop,
      accept: { 'image/*': [] },
    });

  return (
    <div
      {...getRootProps()}
      className="cursor-pointer rounded-lg border-2 border-dashed border-gray-300 bg-white p-4 text-center text-gray-600 transition hover:border-gray-500"
    >
      <input {...getInputProps()} />
      {isDragActive ? (
        <p>Drop the files here ...</p>
      ) : (
        <p>Drag & drop images here, or click to select</p>
      )}
      {acceptedFiles.length > 0 && (
        <ul className="mt-2 text-gray-800">
          {acceptedFiles.map((file) => (
            <li key={file.name}>{file.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default function AdminCowEdit() {
  const { id, locale } = useParams();
  const cowId = Array.isArray(id) ? id[0] : id;
  const router = useRouter();
  const fetchCowById = useCowStore((state) => state.fetchCowById);
  const updateCow = useCowStore((state) => state.updateCow);
  const deleteCow = useCowStore((state) => state.deleteCow);

  const {
    data: cow,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['cow', cowId],
    queryFn: async () => {
      if (cowId) return await fetchCowById(cowId);
      return null;
    },
    enabled: Boolean(cowId),
  });

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<CowFormValues>();

  // State for managing already-uploaded images
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  useEffect(() => {
    if (cow) {
      reset({
        name: cow.name,
        description: cow.description || '',
        calf: cow.calf,
        gender: cow.gender || undefined,
        adoptionStatus: cow.adoptionStatus,
        specialCare: cow.specialCare,
        photos: cow.photos || [],
      });
      setUploadedImages(cow.photos || []);
    }
  }, [cow, reset]);

  // Remove image handler
  const handleRemoveImage = (photo: string) => {
    setUploadedImages((prev) => prev.filter((img) => img !== photo));
  };

  // Mutation for updating the cow.
  const mutation = useMutation({
    mutationFn: async (data: CowFormValues) => {
      if (cowId) {
        // Persist removed images by sending updated `photos` alongside optional new `images`
        const payload: CowFormValues = {
          ...data,
          photos: uploadedImages,
        };
        await updateCow(cowId, payload);
      }
    },
    onSuccess: () => {
      router.push(`/${locale}/dashboard/cows`);
    },
  });

  // Mutation for deleting the cow with confirmation.
  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (cowId) {
        await deleteCow(cowId);
      }
    },
    onSuccess: () => {
      router.push(`/${locale}/dashboard/cows`);
    },
  });

  const onSubmit: SubmitHandler<CowFormValues> = (data) => {
    mutation.mutate(data);
  };

  if (isLoading) return <div className="text-center">Loading...</div>;
  if (error)
    return (
      <div className="text-center text-red-500">
        Error: {error instanceof Error ? error.message : String(error)}
      </div>
    );
  if (!cow) return <div className="text-center">No cow found</div>;

  return (
    <div className="bg-background min-h-screen p-8">
      {/* Breadcrumbs */}
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${locale}`}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${locale}/admin`}>Admin</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${locale}/dashboard`}>
              Dashboard
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/${locale}/dashboard/cows`}>
              Manage Cows
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Edit Cow</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="text-primary mx-auto max-w-3xl p-6">
        <h1 className="mb-4 text-center text-2xl font-bold">{`Edit Cow - ${cow.name}`}</h1>

        {mutation.isError && (
          <div className="mb-4 text-red-500">
            Error: {(mutation.error as Error)?.message}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Name */}
          <Label htmlFor="name">Name:</Label>
          <Input id="name" type="text" {...register('name')} />
          {errors.name && (
            <span className="text-red-500">
              {errors.name.message as string}
            </span>
          )}

          {/* Description */}
          <Label htmlFor="description">Description:</Label>
          <Textarea id="description" {...register('description')} />

          {/* Gender Select - ALWAYS visible, even for calves */}
          <Label htmlFor="gender">Gender:</Label>
          <Controller
            control={control}
            name="gender"
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id="gender">
                  <SelectValue placeholder="Select Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">
                    <div className="flex items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Image src={Bull} alt="Bull" width={36} height={36} />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Bull</p>
                        </TooltipContent>
                      </Tooltip>
                      <span>Male</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="Female">
                    <div className="flex items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Image src={Cow} alt="Cow" width={36} height={36} />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Cow</p>
                        </TooltipContent>
                      </Tooltip>
                      <span>Female</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            )}
          />

          {/* Status Checkboxes with Icon Labels */}
          <div className="flex flex-wrap gap-4">
            {/* Calf Checkbox */}
            <div className="flex items-center gap-2">
              <Controller
                control={control}
                name="calf"
                render={({ field: { onChange, value } }) => (
                  <>
                    <Checkbox checked={value} onCheckedChange={onChange} />
                    <Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Image src={Calf} alt="Calf" width={50} height={50} />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Calf</p>
                        </TooltipContent>
                      </Tooltip>
                    </Label>
                  </>
                )}
              />
            </div>

            {/* Special Care Checkbox */}
            <div className="flex items-center gap-2">
              <Controller
                control={control}
                name="specialCare"
                render={({ field: { onChange, value } }) => (
                  <>
                    <Checkbox checked={value} onCheckedChange={onChange} />
                    <Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Image
                            src={specialCare}
                            alt="specialCare"
                            width={70}
                            height={70}
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Special Care</p>
                        </TooltipContent>
                      </Tooltip>
                    </Label>
                  </>
                )}
              />
            </div>

            {/* Adoption Status Checkbox */}
            <div className="flex items-center gap-2">
              <Controller
                control={control}
                name="adoptionStatus"
                render={({ field: { onChange, value } }) => (
                  <>
                    <Checkbox checked={value} onCheckedChange={onChange} />
                    <Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Image
                            src={Adopt}
                            alt="Adoption Status"
                            width={50}
                            height={50}
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Adoption Status</p>
                        </TooltipContent>
                      </Tooltip>
                    </Label>
                  </>
                )}
              />
            </div>
          </div>

          {/* Display already uploaded images with remove button */}
          <Label>Uploaded Images:</Label>
          <div className="flex flex-wrap gap-4">
            {uploadedImages.map((photo) => (
              <div key={photo} className="relative">
                <Image
                  src={photo}
                  alt="Cow"
                  width={400}
                  height={400}
                  className="rounded-lg border-2 border-gray-300"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(photo)}
                  className="absolute top-2 right-2 rounded-full bg-white p-1 shadow hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>
            ))}
          </div>

          {/* Image Upload */}
          <Label>Upload Images:</Label>
          <Controller
            control={control}
            name="images"
            render={({ field: { onChange } }) => (
              <DropzoneField onChange={onChange} />
            )}
          />

          <button
            type="submit"
            className="bg-primary hover:bg-secondary border-primary w-full cursor-pointer rounded-lg border-2 py-2 text-white transition duration-300 ease-in-out hover:text-black"
          >
            {mutation.isPending ? 'Updating...' : 'Update Cow'}
          </button>
        </form>

        {/* Delete Cow Button */}
        <button
          type="button"
          onClick={() => {
            if (
              confirm(
                'Are you sure you want to delete this cow? This action cannot be undone.',
              )
            ) {
              deleteMutation.mutate();
            }
          }}
          className="mt-4 w-full cursor-pointer rounded-lg bg-red-700 py-2 text-white hover:bg-red-800"
        >
          {deleteMutation.isPending ? 'Deleting...' : 'Delete Cow'}
        </button>
      </div>
    </div>
  );
}
