'use client';

import { useState, useEffect } from 'react';
import {
  useForm,
  useFieldArray,
  Controller,
  SubmitHandler,
} from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { useCowStore } from '@/store/cowStore';
import { useRouter, useParams } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';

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
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Updated Zod schema for cow creation
const cowSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  calf: z.boolean(),
  // Keep gender editable/optional regardless of calf state
  gender: z.enum(['Male', 'Female']).optional(),
  adoptionStatus: z.boolean(),
  specialCare: z.boolean(),
  images: z.array(z.instanceof(File)).optional(),
});

const createCowsSchema = z.object({
  cows: z.array(cowSchema).min(1, 'At least one cow is required'),
});

type CreateCowsFormValues = z.infer<typeof createCowsSchema>;

/**
 * DropzoneField supports uploading multiple images and allows removing individual images.
 */
const DropzoneField = ({ onChange }: { onChange: (files: File[]) => void }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [previewFiles, setPreviewFiles] = useState<
    {
      file: File;
      preview: string;
    }[]
  >([]);

  const onDrop = (acceptedFiles: File[]) => {
    const newFiles = [...files, ...acceptedFiles];
    setFiles(newFiles);
    const newPreviews = acceptedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPreviewFiles((prev) => [...prev, ...newPreviews]);
    onChange(newFiles);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
  });

  const removeFile = (fileToRemove: File) => {
    const updatedFiles = files.filter((file) => file !== fileToRemove);
    setFiles(updatedFiles);
    const updatedPreviews = previewFiles.filter(
      ({ file }) => file !== fileToRemove,
    );
    setPreviewFiles(updatedPreviews);
    onChange(updatedFiles);
  };

  useEffect(() => {
    return () => {
      previewFiles.forEach(({ preview }) => URL.revokeObjectURL(preview));
    };
  }, [previewFiles]);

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
      {files.length > 0 && (
        <>
          <ul className="mt-2 text-gray-800">
            {files.map((file) => (
              <li key={file.name}>{file.name}</li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {previewFiles.map(({ file, preview }, index) => (
              <div key={index} className="relative">
                <Image
                  src={preview}
                  alt="Preview"
                  width={150}
                  height={150}
                  className="rounded object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(file);
                  }}
                  className="absolute top-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 p-1 text-white"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default function AdminCowCreate() {
  const router = useRouter();
  const params = useParams();
  const locale = (params as any).locale || 'en';
  const createCow = useCowStore((state) => state.createCow);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
  } = useForm<CreateCowsFormValues>({
    resolver: zodResolver(createCowsSchema),
    defaultValues: {
      cows: [
        {
          name: '',
          description: '',
          calf: false,
          gender: undefined,
          adoptionStatus: false,
          specialCare: false,
          images: [],
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'cows',
  });

  const mutation = useMutation({
    mutationFn: async (data: CreateCowsFormValues) => {
      const formData = new FormData();
      // For each cow, append its images with a dynamic key ("images-{index}")
      data.cows.forEach((cow, index) => {
        if (cow.images && cow.images.length > 0) {
          cow.images.forEach((file) => {
            formData.append(`images-${index}`, file);
          });
        }
      });
      // Append the cow data as a JSON string.
      formData.append('data', JSON.stringify(data.cows));
      await createCow(formData as any);
    },
    onSuccess: () => {
      router.push(`/${locale}/dashboard/cows`);
    },
  });

  const onSubmit: SubmitHandler<CreateCowsFormValues> = (data) => {
    mutation.mutate(data);
  };

  return (
    <div className="m-8">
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
            <BreadcrumbPage>Create Cows</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="text-primary mx-auto max-w-3xl space-y-6 p-6">
        <h1 className="text-center text-2xl font-bold">Create New Cows</h1>

        {mutation.isError && (
          <div className="text-red-500">
            Error: {(mutation.error as Error)?.message}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {fields.map((field, index) => {
            return (
              <div key={field.id} className="space-y-4 rounded-lg border p-4">
                <h2 className="text-lg font-semibold">
                  Cow {index + 1} -{' '}
                  {getValues(`cows.${index}.name`) || 'New Cow'}
                </h2>

                {/* Name */}
                <div className="space-y-1">
                  <Label htmlFor={`name-${field.id}`}>Name:</Label>
                  <Input
                    id={`name-${field.id}`}
                    type="text"
                    {...register(`cows.${index}.name` as const)}
                  />
                  {errors.cows?.[index]?.name && (
                    <span className="text-red-500">
                      {errors.cows[index].name?.message}
                    </span>
                  )}
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <Label htmlFor={`description-${field.id}`}>
                    Description:
                  </Label>
                  <Textarea
                    id={`description-${field.id}`}
                    {...register(`cows.${index}.description` as const)}
                  />
                </div>

                {/* Calf, Special Care & Gender */}
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="flex items-center justify-center space-x-8">
                    {/* Calf Checkbox */}
                    <div className="flex items-center space-x-2">
                      <Controller
                        control={control}
                        name={`cows.${index}.calf`}
                        render={({ field: { onChange, value } }) => (
                          <>
                            <Checkbox
                              id={`calf-${field.id}`}
                              checked={value}
                              onCheckedChange={(checked) => onChange(checked)}
                            />
                            <Label htmlFor={`calf-${field.id}`}>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Image
                                    src={Calf}
                                    alt="Calf"
                                    width={50}
                                    height={50}
                                  />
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
                    <div className="flex items-center space-x-2">
                      <Controller
                        control={control}
                        name={`cows.${index}.specialCare`}
                        render={({ field: { onChange, value } }) => (
                          <>
                            <Checkbox
                              id={`specialCare-${field.id}`}
                              checked={value}
                              onCheckedChange={(checked) => onChange(checked)}
                            />
                            <Label htmlFor={`specialCare-${field.id}`}>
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
                        name={`cows.${index}.adoptionStatus` as const}
                        render={({ field: { onChange, value } }) => (
                          <>
                            <Checkbox
                              checked={value}
                              onCheckedChange={onChange}
                            />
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

                  {/* Gender ALWAYS visible/editable */}
                  <div className="flex items-center justify-center space-x-4">
                    <Label htmlFor={`gender-${field.id}`}>Gender:</Label>
                    <Controller
                      control={control}
                      name={`cows.${index}.gender` as const}
                      render={({ field }) => (
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || undefined}
                        >
                          <SelectTrigger
                            id={`gender-${index}`}
                            className="min-w-[180px]"
                          >
                            <SelectValue placeholder="Select Gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">
                              <div className="flex items-center gap-2">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Image
                                      src={Bull}
                                      alt="Bull"
                                      width={36}
                                      height={36}
                                    />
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
                                    <Image
                                      src={Cow}
                                      alt="Cow"
                                      width={36}
                                      height={36}
                                    />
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
                  </div>
                </div>

                {/* Image Upload */}
                <div className="space-y-1">
                  <Label>Upload Images:</Label>
                  <Controller
                    control={control}
                    name={`cows.${index}.images` as const}
                    render={({ field: { onChange } }) => (
                      <DropzoneField onChange={onChange} />
                    )}
                  />
                </div>

                {/* Remove Cow Button */}
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="mt-2 text-red-500"
                >
                  Remove Cow
                </button>
              </div>
            );
          })}

          {/* Add Another Cow Button */}
          <Button
            type="button"
            onClick={() =>
              append({
                name: '',
                description: '',
                calf: false,
                gender: undefined,
                adoptionStatus: false,
                specialCare: false,
                images: [],
              })
            }
            className="bg-secondary text-secondary-foreground hover:text-secondary hover:bg-secondary-foreground w-full cursor-pointer rounded px-4 py-2"
          >
            Add Another Cow
          </Button>

          <Button
            type="submit"
            className="bg-primary w-full cursor-pointer rounded-lg py-2 text-white"
          >
            {mutation.isPending ? 'Creating...' : 'Create Cows'}
          </Button>
        </form>
      </div>
    </div>
  );
}
