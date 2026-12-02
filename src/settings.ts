import type { App } from 'obsidian';
import { Notice, PluginSettingTab, Setting } from 'obsidian';
import { PLUGIN_FEATURE, normalizeLicenseCode, verifyLicense } from './license';
import {
	clearLicense,
	isLicensed,
	licensePayload,
	notifyLicenseChanged,
	setLicense,
} from './license-state';
import type CrispBasePlugin from './main';
import { withLicense, withoutLicense } from './plugin-data';
import { t } from './i18n';

export class CrispBaseSettingTab extends PluginSettingTab {
	private code = '';
	private busy = false;

	constructor(app: App, private readonly plugin: CrispBasePlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl
			.createDiv({ cls: 'crisp-brand-header' })
			.createEl('h2', { text: 'Crisp Base' });
		containerEl.createEl('p', { text: t('换个视图，管好笔记', 'Switch the view, manage your notes'), cls: 'crisp-brand-slogan' });
		this.renderAbout();

		if (isLicensed()) {
			const payload = licensePayload();
			new Setting(containerEl)
				.setName(t('状态', 'License status'))
				.setDesc(
					`${t('已激活', 'Activated')} · ${payload?.product ?? ''}${
						payload?.expiresAt
							? ` · ${t('到期', 'Expires')} ${String(payload.expiresAt).split('T')[0]}`
							: ''
					}`,
				)
				.addButton((button) =>
					button.setButtonText(t('清除激活', 'Deactivate')).onClick(() => {
						clearLicense();
						void this.plugin.updatePluginData(withoutLicense);
						notifyLicenseChanged();
						this.display();
					}),
				);
			return;
		}

		new Setting(containerEl)
			.setName(t('激活码', 'License key'))
			.setDesc(t('格式为 payload.signature；支持 Crisp Suite / Crisp Base 授权', 'Format: payload.signature. Crisp Suite and Crisp Base licenses are supported.'))
			.addText((text) =>
				text
					.setPlaceholder('xxxx.xxxx')
					.setValue(this.code)
					.onChange((value) => {
						this.code = value;
					}),
			)
			.addButton((button) => {
				button
					.setButtonText(this.busy ? t('验证中…', 'Verifying…') : t('激活', 'Activate'))
					.setDisabled(this.busy);
				button.onClick(async () => {
					this.busy = true;
					this.display();
					const code = normalizeLicenseCode(this.code);
					const result = await verifyLicense(code, PLUGIN_FEATURE);
					if (result.valid && result.payload) {
						setLicense(true, code, result.payload);
						await this.plugin.updatePluginData((data) =>
							withLicense(data, code, Date.now()),
						);
						new Notice(t('Crisp Base 已激活', 'Crisp Base activated'));
						notifyLicenseChanged();
					} else {
						new Notice(t(`激活失败：${result.reason ?? '未知错误'}`, `Activation failed: ${result.reason ?? 'unknown error'}`));
					}
					this.busy = false;
					this.display();
				});
			});
	}

	private renderAbout(): void {
		const { containerEl } = this;
		const about = containerEl.createDiv({ cls: 'cb-about' });
		about.createEl('h3', {
			cls: 'cb-about-title',
			text: t('关于 Crisp Base', 'About Crisp Base'),
		});
		about.createEl('p', {
			cls: 'cb-about-description',
			text: t('Notion-like 数据库视图套件（看板 / 日历 / 时间线 / 关联 / 画廊）。', 'Notion-like database views: board, calendar, timeline, relations and gallery.'),
		});
		const author = about.createEl('p', { cls: 'cb-about-author' });
		author.createSpan({ text: t('作者：', 'Author: ') });
		author.createEl('a', {
			cls: 'cb-about-author-link',
			text: t('小红书 letschips', 'letschips on Xiaohongshu'),
			attr: {
				href: 'https://xhslink.cn/m/3MwtKu4822b',
				target: '_blank',
				rel: 'noopener noreferrer',
			},
		});
	}
}
