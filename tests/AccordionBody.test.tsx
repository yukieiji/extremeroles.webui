import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { AccordionBody } from "@/components/blocks/AccordionBody";

// トグルの挙動を検証するためのラッパー。
// React は関数内で定義されたコンポーネントを毎回別物として扱うため、
// 状態を失わないようモジュールレベルに定義する。
function TestWrapper() {
	const [isOpen, setIsOpen] = React.useState(false);

	return (
		<AccordionBody
			title="Test Title"
			isOpen={isOpen}
			onToggle={() => setIsOpen(!isOpen)}
		>
			<div>Test Content</div>
		</AccordionBody>
	);
}

describe("AccordionBody", () => {
	it("should display title and content when open", () => {
		const onToggle = vi.fn();
		render(
			<AccordionBody title="Test Title" isOpen={true} onToggle={onToggle}>
				<div>Test Content</div>
			</AccordionBody>,
		);

		expect(screen.getByText("Test Title")).toBeInTheDocument();
		expect(screen.getByText("Test Content")).toBeInTheDocument();

		const button = screen.getByRole("button");
		expect(button).toHaveAttribute("aria-expanded", "true");
	});

	it("should handle toggle lifecycle (initial closed, open, close)", () => {
		render(<TestWrapper />);
		const button = screen.getByRole("button");

		// 1. 初期状態: 閉じている
		expect(button).toHaveAttribute("aria-expanded", "false");
		// 閉じているときはコンテンツがレンダリングされないことを確認
		expect(screen.queryByText("Test Content")).not.toBeInTheDocument();

		// 2. 開く動作
		fireEvent.click(button);
		expect(button).toHaveAttribute("aria-expanded", "true");
		const content = screen.getByText("Test Content");
		const gridContainer = content.closest(".grid");
		expect(gridContainer).toHaveClass("grid-rows-[1fr]");

		// 3. 閉じる動作
		fireEvent.click(button);
		expect(button).toHaveAttribute("aria-expanded", "false");
		expect(screen.queryByText("Test Content")).not.toBeInTheDocument();
	});
});
