import { expect, test } from "bun:test";
import { CUSTOM_QUANTITY, expressPrintingForm, expressQuantityChoices, formScreens } from "./forms";
import { answersForSubmission, packagingForm, printingForm } from "./forms";
import { buildExpressWhatsappMessage, expressAnswersSchema } from "./express-validation";

const answers = { name: "Test Person", whatsapp: "08030000000", needPrinted: "Stickers", quantityChoice: "250 pcs (Most Popular ⭐)", design: "Yes, I have it ready", urgent: "Yes, within 1-2 days" };
test("Express always has exactly three screens, including conditional Other on screen 2", () => {
  expect(formScreens(expressPrintingForm, answers).map((s) => s.map((f) => f.id))).toEqual([["name", "whatsapp"], ["needPrinted", "quantityChoice"], ["design", "urgent"]]);
  expect(formScreens(expressPrintingForm, { ...answers, needPrinted: "Other", quantityChoice: "100 pcs (Most Popular ⭐)" }).map((s) => s.map((f) => f.id))).toEqual([["name", "whatsapp"], ["needPrinted", "quantityChoice", "otherPrinted"], ["design", "urgent"]]);
});
test("each product receives exactly its requested quantity choices", () => {
  expect(CUSTOM_QUANTITY).toBe("Custom Quantity");
  expect(expressQuantityChoices).toEqual({
    Stickers: ["100 pcs", "250 pcs (Most Popular ⭐)", "500 pcs", "Custom Quantity"],
    "Business Cards": ["100 pcs", "250 pcs (Most Popular ⭐)", "500 pcs", "Custom Quantity"],
    "Flyers/Posters": ["100 pcs", "250 pcs (Most Popular ⭐)", "500 pcs", "Custom Quantity"],
    Banners: ["1 pc", "2 pcs (Most Popular ⭐)", "5 pcs", "Custom Quantity"],
    "Branded Shirts": ["5 pcs", "10 pcs (Most Popular ⭐)", "25 pcs", "Custom Quantity"],
    Other: ["50 pcs", "100 pcs (Most Popular ⭐)", "250 pcs", "Custom Quantity"],
  });
});
test("Other requires a specification and unrelated hidden Other answers are removed", () => {
  const other = { ...answers, needPrinted: "Other", quantityChoice: "100 pcs (Most Popular ⭐)" };
  expect(expressAnswersSchema.safeParse(other).success).toBe(false);
  expect(expressAnswersSchema.parse({ ...other, otherPrinted: "Booklets" }).otherPrinted).toBe("Booklets");
  expect(expressAnswersSchema.parse({ ...answers, otherPrinted: "Booklets" }).otherPrinted).toBe("");
});
test("server validation rejects quantity choices that do not match the selected product", () => {
  expect(expressAnswersSchema.parse(answers).quantityChoice).toBe("250 pcs (Most Popular ⭐)");
  expect(expressAnswersSchema.safeParse({ ...answers, needPrinted: "Banners" }).success).toBe(false);
  expect(expressAnswersSchema.safeParse({ ...answers, quantityChoice: "250" }).success).toBe(false);
  expect(expressAnswersSchema.safeParse({ ...answers, quantityChoice: "" }).success).toBe(false);
});
test("custom quantity requires a typed amount, and preset choices clear it", () => {
  const custom = { ...answers, quantityChoice: CUSTOM_QUANTITY, quantity: "3,750" };
  expect(expressAnswersSchema.safeParse({ ...custom, quantity: "" }).success).toBe(false);
  const parsed = expressAnswersSchema.parse(custom);
  expect(parsed.quantity).toBe("3,750");
  expect(parsed.quantityChoice).toBe(CUSTOM_QUANTITY);
  expect(expressAnswersSchema.parse({ ...custom, quantityChoice: "100 pcs", quantity: "leftover" }).quantity).toBe("");
});
test("WhatsApp is a digit string preserving leading zeros, never exponential notation", () => {
  expect(expressAnswersSchema.parse(answers).whatsapp).toBe("08030000000");
  expect(expressAnswersSchema.safeParse({ ...answers, whatsapp: "8e10" }).success).toBe(false);
});
test("only the requested dropdown choices are accepted", () => {
  for (const key of ["needPrinted", "design", "urgent"]) expect(expressAnswersSchema.safeParse({ ...answers, [key]: "invalid" }).success).toBe(false);
});

test("WhatsApp handoff uses the requested message and removes the Popular label from its quantity", () => {
  expect(buildExpressWhatsappMessage(answers)).toBe(
    "Hello PureGold Prints, I just submitted a request. My name is Test Person. I need Stickers - Quantity: 250 pcs.",
  );
  expect(buildExpressWhatsappMessage({
    ...answers,
    name: "Test Person",
    needPrinted: "Other",
    quantityChoice: CUSTOM_QUANTITY,
    quantity: "3,750",
    otherPrinted: "Booklets",
  })).toBe(
    "Hello PureGold Prints, I just submitted a request. My name is Test Person. I need Other - Quantity: 3,750. My custom request is: Booklets.",
  );
});

test("answers hidden by the packaging and printing branches are excluded before saving", () => {
  const packagingAnswers = answersForSubmission(packagingForm, {
    knowWhat: "No, I want recommendations based on my goals",
    packagingType: "Pouches",
    quantity: "1,000",
    preferences: "Matte finish",
  });
  expect(packagingAnswers["knowWhat"]).toBe("No, I want recommendations based on my goals");
  expect(packagingAnswers["packagingType"]).toBeUndefined();
  expect(packagingAnswers["quantity"]).toBeUndefined();
  expect(packagingAnswers["preferences"]).toBeUndefined();

  const printingAnswers = answersForSubmission(printingForm, {
    knowSpecs: "No, I want recommendations based on my project",
    specs: "A3, glossy stock",
  });
  expect(printingAnswers["specs"]).toBeUndefined();
});
