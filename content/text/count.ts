import type { Lang } from '@/src/shared/lang';

/** A noun's forms by what the language counts as one, few or many; `other` stands for every form not given. */
type CountForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** How a language writes a number ("1,234"), and the form of a noun that agrees with one. */
export function counting(lang: Lang): { number: (n: number) => string; agree: (n: number, forms: CountForms) => string } {
  const format = new Intl.NumberFormat(lang);
  const rules = new Intl.PluralRules(lang);
  return { number: (n) => format.format(n), agree: (n, forms) => forms[rules.select(n)] ?? forms.other };
}
