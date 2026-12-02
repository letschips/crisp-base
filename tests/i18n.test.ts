import { afterEach, describe, expect, it, vi } from 'vitest';

// 界面语言跟随 Obsidian：中文（含繁体）显示中文，其他语言显示英文。
async function load(language: string) {
	vi.resetModules();
	vi.doMock('obsidian', () => ({ getLanguage: () => language }));
	const colors = await import('../src/option-colors');
	const license = await import('../src/license');
	return { colors, license };
}

afterEach(() => {
	vi.doUnmock('obsidian');
	vi.resetModules();
});

describe('interface language', () => {
	it('shows English when Obsidian is English', async () => {
		const { colors, license } = await load('en');
		expect(colors.OPTION_COLOR_LABELS.red).toBe('Red');
		expect((await license.verifyLicense('', 'crisp-base', { skipOnlineCheck: true })).reason).toBe('The license key is empty');
	});

	it('keeps Chinese for zh and zh-TW', async () => {
		for (const language of ['zh', 'zh-TW']) {
			const { colors, license } = await load(language);
			expect(colors.OPTION_COLOR_LABELS.red).toBe('红');
			expect((await license.verifyLicense('', 'crisp-base', { skipOnlineCheck: true })).reason).toBe('授权码为空');
		}
	});

	it('falls back to English for other languages', async () => {
		const { colors } = await load('ja');
		expect(colors.OPTION_COLOR_LABELS.red).toBe('Red');
	});
});
