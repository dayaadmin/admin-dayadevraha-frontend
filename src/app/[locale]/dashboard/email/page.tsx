'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { RefreshCcw } from 'lucide-react';
import * as TagsInput from '@/components/ui/tags-input';
import * as FileUpload from '@/components/ui/file-upload';
import apiClient from '@/apiClient';

export default function SendEmailPage() {
  const [form, setForm] = useState({
    to: [],
    cc: [],
    bcc: [],
    subject: '',
    content: [{ heading: '', paragraph: '' }],
    attachments: [],
  });

  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState('');

  const handleContentChange = (
    index: number,
    field: 'heading' | 'paragraph',
    value: string,
  ) => {
    const updated = [...form.content];
    updated[index][field] = value;
    setForm((prev) => ({ ...prev, content: updated }));
  };

  const addSection = () => {
    setForm((prev) => ({
      ...prev,
      content: [...prev.content, { heading: '', paragraph: '' }],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Sending...');

    const attachments = await Promise.all(
      files.map(async (file) => {
        const content = await file.arrayBuffer();
        return {
          filename: file.name,
          content: Buffer.from(content).toString('base64'),
          source: 'inline',
        };
      }),
    );

    try {
      await apiClient.post('/email/send', {
        ...form,
        attachments,
      });
      setStatus('Email sent successfully!');
    } catch (error) {
      console.error(error);
      setStatus('Failed to send email.');
    }
  };

  const renderTagsInput = (
    label: string,
    field: 'to' | 'cc' | 'bcc',
    placeholder: string,
  ) => (
    <TagsInput.TagsInput
      value={form[field]}
      onValueChange={(val: string[]) =>
        setForm((prev) => ({ ...prev, [field]: val }))
      }
      editable
      addOnPaste
    >
      <TagsInput.TagsInputLabel>{label}</TagsInput.TagsInputLabel>
      <TagsInput.TagsInputList>
        {form[field].map((email) => (
          <TagsInput.TagsInputItem key={email} value={email}>
            {email}
          </TagsInput.TagsInputItem>
        ))}
        <TagsInput.TagsInputInput placeholder={placeholder} />
      </TagsInput.TagsInputList>
      <TagsInput.TagsInputClear asChild>
        <Button type="button" variant="outline" size="sm">
          <RefreshCcw className="mr-1 h-4 w-4" />
          Clear
        </Button>
      </TagsInput.TagsInputClear>
    </TagsInput.TagsInput>
  );

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Send Custom Email</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-4">
          {renderTagsInput('To', 'to', 'Enter recipient email(s)')}
          {renderTagsInput('CC', 'cc', 'Enter CC email(s)')}
          {renderTagsInput('BCC', 'bcc', 'Enter BCC email(s)')}
        </div>

        <Input
          type="text"
          required
          placeholder="Subject"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
        />

        {form.content.map((block, idx) => (
          <div
            key={idx}
            className="bg-muted/20 space-y-2 rounded-md border p-4"
          >
            <Input
              type="text"
              required
              placeholder="Section Heading"
              value={block.heading}
              onChange={(e) =>
                handleContentChange(idx, 'heading', e.target.value)
              }
            />
            <Textarea
              required
              placeholder="Section Paragraph"
              value={block.paragraph}
              onChange={(e) =>
                handleContentChange(idx, 'paragraph', e.target.value)
              }
            />
          </div>
        ))}

        <Button type="button" onClick={addSection} variant="outline">
          + Add Section
        </Button>

        <div className="pt-4">
          <label className="mb-1 block text-sm font-medium">Attachments</label>
          <FileUpload.Root
            value={files}
            onValueChange={(newFiles) => setFiles(newFiles)}
            multiple
          >
            <FileUpload.Dropzone />
            <FileUpload.Trigger className="mt-2 rounded-md border px-4 py-2 text-sm">
              Select Files
            </FileUpload.Trigger>
            <FileUpload.List>
              {files.map((file) => (
                <FileUpload.Item key={file.name} value={file}>
                  <FileUpload.ItemPreview />
                  <FileUpload.ItemMetadata />
                  <FileUpload.ItemProgress />
                  <FileUpload.ItemDelete />
                </FileUpload.Item>
              ))}
            </FileUpload.List>
            <FileUpload.Clear className="text-muted-foreground mt-2 text-sm underline">
              Clear All
            </FileUpload.Clear>
          </FileUpload.Root>
        </div>

        <Button type="submit">Send Email</Button>
        {status && <p className="text-muted-foreground text-sm">{status}</p>}
      </form>
    </div>
  );
}
