import type { TerminologyEntry, Character } from '@/types';

export interface ReplaceRule {
  find: string;
  replace: string;
  priority: number;
  regex?: boolean;
  ignoreCase?: boolean;
  wholeWord?: boolean;
}

export class ReplaceEngine {
  private history: Array<{ original: string; replaced: string; rule: ReplaceRule }> = [];

  /**
   * Create rules from terminology entries and character names
   */
  createRules(
    terminology: TerminologyEntry[],
    characters: Character[],
    editedContent: string
  ): ReplaceRule[] {
    const rules: ReplaceRule[] = [];

    // Add terminology rules
    terminology.forEach((term) => {
      if (term.nameChinese && term.nameVietnamese) {
        rules.push({
          find: term.nameChinese,
          replace: term.nameVietnamese,
          priority: term.priority || 50,
        });
      }
    });

    // Add character name mapping rules
    characters.forEach((char) => {
      if (char.nameChinese && char.nameVietnamese) {
        rules.push({
          find: char.nameChinese,
          replace: char.nameVietnamese,
          priority: 100, // Character names have higher priority
        });
      }
    });

    // Sort by priority (descending)
    return rules.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Preview replacements without applying them
   */
  preview(
    text: string,
    rules: ReplaceRule[]
  ): { original: string; replaced: string; matches: number } {
    let result = text;
    let matchCount = 0;

    rules.forEach((rule) => {
      const regex = this.buildRegex(rule);
      const matches = text.match(regex);
      if (matches) {
        matchCount += matches.length;
        result = result.replace(regex, rule.replace);
      }
    });

    return {
      original: text,
      replaced: result,
      matches: matchCount,
    };
  }

  /**
   * Apply replacement and record in history
   */
  replace(text: string, rules: ReplaceRule[]): { result: string; applied: ReplaceRule[] } {
    let result = text;
    const appliedRules: ReplaceRule[] = [];

    rules.forEach((rule) => {
      const regex = this.buildRegex(rule);
      if (regex.test(result)) {
        const before = result;
        result = result.replace(regex, rule.replace);
        if (result !== before) {
          appliedRules.push(rule);
          this.history.push({
            original: before,
            replaced: result,
            rule,
          });
        }
      }
    });

    return { result, applied: appliedRules };
  }

  /**
   * Replace all occurrences in text
   */
  replaceAll(text: string, rules: ReplaceRule[]): string {
    let result = text;

    rules.forEach((rule) => {
      const regex = this.buildRegex(rule);
      result = result.replace(regex, rule.replace);
    });

    return result;
  }

  /**
   * Replace using regex pattern
   */
  replaceRegex(text: string, pattern: string, replacement: string, flags = 'g'): string {
    try {
      const regex = new RegExp(pattern, flags);
      return text.replace(regex, replacement);
    } catch (e) {
      console.error('Invalid regex pattern:', e);
      return text;
    }
  }

  /**
   * Build regex from rule
   */
  private buildRegex(rule: ReplaceRule): RegExp {
    let pattern = rule.find;
    let flags = 'g';

    if (rule.ignoreCase) {
      flags += 'i';
    }

    if (rule.wholeWord) {
      pattern = `\\b${this.escapeRegex(pattern)}\\b`;
    } else if (!rule.regex) {
      pattern = this.escapeRegex(pattern);
    }

    try {
      return new RegExp(pattern, flags);
    } catch (e) {
      // Fallback to literal string matching
      return new RegExp(this.escapeRegex(rule.find), flags);
    }
  }

  /**
   * Escape regex special characters
   */
  private escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Undo last replacement
   */
  undo(): boolean {
    if (this.history.length === 0) return false;
    this.history.pop();
    return true;
  }

  /**
   * Clear history
   */
  clearHistory(): void {
    this.history = [];
  }

  /**
   * Get history
   */
  getHistory() {
    return this.history;
  }

  /**
   * Highlight matches in text
   */
  highlightMatches(text: string, rules: ReplaceRule[]): string {
    let result = text;

    rules.forEach((rule) => {
      const regex = this.buildRegex(rule);
      result = result.replace(regex, `<mark class="bg-yellow-200">$&</mark>`);
    });

    return result;
  }

  /**
   * Find all matches
   */
  findMatches(text: string, pattern: string, ignoreCase = false): Array<{ match: string; index: number }> {
    const flags = ignoreCase ? 'gi' : 'g';
    const regex = new RegExp(this.escapeRegex(pattern), flags);
    const matches = [];
    let match;

    while ((match = regex.exec(text)) !== null) {
      matches.push({
        match: match[0],
        index: match.index,
      });
    }

    return matches;
  }
}

export const replaceEngine = new ReplaceEngine();
