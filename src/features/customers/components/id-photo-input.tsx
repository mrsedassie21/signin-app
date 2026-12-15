import { IdCard, ImageUp, RefreshCw, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { DragEvent } from "react";

import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";

import { toJpegDataUrl } from "../lib/image";

export function IdPhotoInput({
	value,
	invalid,
	onChange,
	onBlur,
}: {
	value: string;
	invalid: boolean;
	onChange: (value: string) => void;
	onBlur: () => void;
}) {
	const inputId = useId();
	const input = useRef<HTMLInputElement>(null);
	const [dragging, setDragging] = useState(false);
	const [working, setWorking] = useState(false);
	const [problem, setProblem] = useState<string | null>(null);

	async function accept(file: File | undefined) {
		if (!file) return;

		setWorking(true);
		setProblem(null);

		try {
			onChange(await toJpegDataUrl(file));
		} catch (error) {
			setProblem(error instanceof Error ? error.message : "This photo could not be used.");
		} finally {
			setWorking(false);
			onBlur();
		}
	}

	function handleDrop(event: DragEvent) {
		event.preventDefault();
		setDragging(false);
		void accept(event.dataTransfer.files[0]);
	}

	const picker = (
		<input
			ref={input}
			id={inputId}
			type="file"
			accept="image/*"
			className="sr-only"
			aria-invalid={invalid}
			onChange={(event) => {
				void accept(event.target.files?.[0]);
				event.target.value = "";
			}}
		/>
	);

	if (value) {
		return (
			<div className="grid gap-3">
				{picker}
				<img
					src={value}
					alt="The customer's ID"
					className="aspect-video w-full min-w-0 rounded-xl border bg-muted object-contain"
				/>
				<div className="flex gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="flex-1"
						onClick={() => input.current?.click()}
						disabled={working}
					>
						{working ? <Spinner /> : <RefreshCw />}
						Replace
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => {
							onChange("");
							onBlur();
						}}
					>
						<Trash2 />
						Remove
					</Button>
				</div>
				{problem && <p className="text-sm text-destructive">{problem}</p>}
			</div>
		);
	}

	return (
		<div className="grid gap-2">
			{picker}
			<label
				htmlFor={inputId}
				onDragOver={(event) => {
					event.preventDefault();
					setDragging(true);
				}}
				onDragLeave={() => setDragging(false)}
				onDrop={handleDrop}
				data-dragging={dragging}
				aria-invalid={invalid}
				className="flex aspect-video min-w-0 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-muted/40 p-6 text-center transition-colors hover:bg-muted aria-invalid:border-destructive data-[dragging=true]:border-primary data-[dragging=true]:bg-primary/5"
			>
				{working ? (
					<Spinner className="size-6" />
				) : (
					<span className="flex size-12 items-center justify-center rounded-full bg-background shadow-sm">
						<IdCard className="size-6 text-muted-foreground" />
					</span>
				)}
				<span className="grid gap-1">
					<span className="text-sm font-medium">Add a photo of the ID</span>
					<span className="text-xs text-muted-foreground">
						Drop an image here, or click to take or choose one
					</span>
				</span>
				<span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
					<ImageUp className="size-3.5" />
					Choose photo
				</span>
			</label>
			{problem && <p className="text-sm text-destructive">{problem}</p>}
		</div>
	);
}
