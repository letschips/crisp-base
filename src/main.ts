import { Notice, Plugin, parsePropertyId } from 'obsidian';
import { preserveUnreadableData, verifyDataWrite } from './data-safety';
import { PLUGIN_FEATURE, inheritSiblingLicense, normalizeLicenseCode, verifyLicense } from './license';
import {
	clearLicense,
	notifyLicenseChanged,
	setLicense,
} from './license-state';
import { initOptionColors } from './option-colors';
import type { CrispBaseData } from './plugin-data';
import { normalizePluginData, withLicense, withOptionColors } from './plugin-data';
import { CrispBaseSettingTab } from './settings';
import { CRISP_BASE_BOARD_VIEW_TYPE, CrispBaseBoardView } from './crisp-base-board-view';
import {
	CRISP_BASE_CALENDAR_VIEW_TYPE,
	CrispBaseCalendarView,
} from './crisp-base-calendar-view';
import {
	CRISP_BASE_TIMELINE_VIEW_TYPE,
	CrispBaseTimelineView,
} from './crisp-base-timeline-view';
import {
	CRISP_BASE_RELATIONS_VIEW_TYPE,
	CrispBaseRelationsView,
} from './crisp-base-relations-view';
import {
	CRISP_BASE_GALLERY_VIEW_TYPE,
	CrispBaseGalleryView,
} from './crisp-base-gallery-view';
import { t } from './i18n';

export default class CrispBasePlugin extends Plugin {

	private dataWriteBlocked = false;
	private pluginData: CrispBaseData = {};
	private saveQueue: Promise<void> = Promise.resolve();
	private unloaded = false;
	/** Result of the stored code's online check: true when it passed or no check was needed to reject it. */
	private ownLicenseCheck: Promise<boolean> = Promise.resolve(false);

	/** Applies `update` to the latest data and saves; saves run one at a time so none is lost. */
	updatePluginData(update: (data: CrispBaseData) => CrispBaseData): Promise<void> {
		const run = this.saveQueue.then(async () => {
			const next = update(this.pluginData);
			this.pluginData = next;
			if (this.dataWriteBlocked) return;
			await this.saveData(next);
			await verifyDataWrite(this.app.vault.adapter, `${this.manifest.dir}/data.json`, next);
		});
		this.saveQueue = run.catch((error: unknown) => {
			console.error('Crisp Base could not save data.json', error);
			new Notice(t('Crisp Base 设置保存失败，请检查库文件夹是否可写。', "Crisp Base: couldn't save settings. Check that the vault folder is writable."));
		});
		return this.saveQueue;
	}

	// Never overwrite a data.json that could not be read and could not be backed up either.
	async saveData(data: unknown): Promise<void> {
		if (this.dataWriteBlocked) return;
		await super.saveData(data);
	}

	// data.json changed on disk (iCloud / Obsidian Sync from another device): adopt it, so the next save
	// does not overwrite that device's option colors. The license state is left as verified at load.
	async onExternalSettingsChange(): Promise<void> {
		await this.saveQueue;
		const raw: unknown = await this.loadData();
		if (raw === undefined || raw === null) return;
		const data = normalizePluginData(raw);
		this.pluginData = data;
		initOptionColors(data.optionColors ?? {}, (map) =>
			this.updatePluginData((current) => withOptionColors(current, map)),
		);
	}

	// loadData() yields undefined when data.json exists but cannot be read; keep a copy before defaults take over.
	private async protectUnreadableData(raw: unknown): Promise<void> {
		if (raw !== undefined) return;
		const result = await preserveUnreadableData(this.app.vault.adapter, `${this.manifest.dir}/data.json`);
		if (result.state === 'preserved') {
			new Notice(t(`Crisp Base 的设置文件无法读取，已备份为 ${result.backupPath.split('/').pop()} 并恢复默认设置。`, `Crisp Base: the settings file couldn't be read. It was backed up as ${result.backupPath.split('/').pop()} and defaults were restored.`), 12000);
		} else if (result.state === 'failed') {
			this.dataWriteBlocked = true;
			console.error('Crisp Base could not back up unreadable data.json', result.error);
			new Notice(t('Crisp Base 的设置文件无法读取，也无法备份。为保护原文件，本次运行不会保存设置。', "Crisp Base: the settings file couldn't be read or backed up. To protect the original file, settings won't be saved in this session."), 0);
		}
	}
	async onload() {
		this.addSettingTab(new CrispBaseSettingTab(this.app, this));

		const registered = this.registerBasesView(CRISP_BASE_BOARD_VIEW_TYPE, {
			name: t('Crisp Base 看板', 'Crisp Base Board'),
			icon: 'kanban',
			factory: (controller, containerEl) =>
				new CrispBaseBoardView(controller, containerEl),
			options: () => [
				{
					type: 'group',
					displayName: t('看板', 'Board'),
					items: [
						{
							type: 'property',
							key: 'board.groupBy',
							displayName: t('分组属性', 'Group by property'),
							placeholder: 'status',
							filter: (propertyId) => {
								return parsePropertyId(propertyId).type === 'note';
							},
						},
						{
							type: 'multitext',
							key: 'board.extraColumns',
							displayName: t('始终显示的分组', 'Always show groups'),
							default: [],
						},
						{
							type: 'slider',
							key: 'board.cardLimit',
							displayName: t('每列最多卡片数', 'Max cards per column'),
							default: 200,
							min: 20,
							max: 2000,
							step: 10,
						},
						{
							type: 'multitext',
							key: 'board.columnOrder',
							displayName: t('分组顺序', 'Group order'),
							default: [],
						},
						{
							type: 'file',
							key: 'board.template',
							displayName: t('新建模板（可选）', 'New note template (optional)'),
							placeholder: t('Templates/任务.md', 'Templates/Task.md'),
							filter: (file) => file.extension === 'md',
						},
					],
				},
			],
		});

		if (!registered) {
			console.warn('[crisp-base] Bases is not enabled; Crisp Base Board view was not registered.');
			return;
		}

		this.registerBasesView(CRISP_BASE_CALENDAR_VIEW_TYPE, {
			name: t('Crisp Base 日历', 'Crisp Base Calendar'),
			icon: 'calendar',
			factory: (controller, containerEl) =>
				new CrispBaseCalendarView(controller, containerEl),
			options: () => [
				{
					type: 'group',
					displayName: t('日历', 'Calendar'),
					items: [
						{
							type: 'property',
							key: 'calendar.dateProperty',
							displayName: t('日期属性', 'Date property'),
							placeholder: 'due',
							filter: (propertyId) =>
								parsePropertyId(propertyId).type === 'note',
						},
						{
							type: 'dropdown',
							key: 'calendar.weekStart',
							displayName: t('每周起始日', 'Week starts on'),
							default: 'monday',
							options: {
								monday: t('星期一', 'Monday'),
								sunday: t('星期日', 'Sunday'),
							},
						},
					],
				},
			],
		});

		this.registerBasesView(CRISP_BASE_TIMELINE_VIEW_TYPE, {
			name: t('Crisp Base 时间线', 'Crisp Base Timeline'),
			icon: 'calendar-range',
			factory: (controller, containerEl) =>
				new CrispBaseTimelineView(controller, containerEl),
			options: () => [
				{
					type: 'group',
					displayName: t('时间线', 'Timeline'),
					items: [
						{
							type: 'property',
							key: 'timeline.startDate',
							displayName: t('开始日期属性', 'Start date property'),
							placeholder: 'start',
							filter: (propertyId) =>
								parsePropertyId(propertyId).type === 'note',
						},
						{
							type: 'property',
							key: 'timeline.endDate',
							displayName: t('结束日期属性（可选）', 'End date property (optional)'),
							placeholder: 'end',
							filter: (propertyId) =>
								parsePropertyId(propertyId).type === 'note',
						},
						{
							type: 'property',
							key: 'timeline.groupBy',
							displayName: t('行分组属性', 'Group rows by property'),
							placeholder: 'status',
							filter: (propertyId) =>
								parsePropertyId(propertyId).type === 'note',
						},
						{
							type: 'dropdown',
							key: 'timeline.scale',
							displayName: t('缩放密度', 'Zoom density'),
							default: 'normal',
							options: {
								compact: t('紧凑', 'Compact'),
								normal: t('标准', 'Normal'),
								wide: t('宽松', 'Wide'),
							},
						},
					],
				},
			],
		});

		this.registerBasesView(CRISP_BASE_RELATIONS_VIEW_TYPE, {
			name: t('Crisp Base 关联', 'Crisp Base Relations'),
			icon: 'share-2',
			factory: (controller, containerEl) =>
				new CrispBaseRelationsView(controller, containerEl),
			options: () => [
				{
					type: 'group',
					displayName: t('关联', 'Relations'),
					items: [
						{
							type: 'property',
							key: 'relations.linkProperty',
							displayName: t('链接属性（可选）', 'Link property (optional)'),
							placeholder: 'related',
							filter: (propertyId) =>
								parsePropertyId(propertyId).type === 'note',
						},
						{
							type: 'property',
							key: 'relations.groupBy',
							displayName: t('标签颜色属性', 'Chip color property'),
							placeholder: 'status',
							filter: (propertyId) =>
								parsePropertyId(propertyId).type === 'note',
						},
						{
							type: 'toggle',
							key: 'relations.showBacklinks',
							displayName: t('显示传入链接', 'Show incoming links'),
							default: true,
						},
						{
							type: 'toggle',
							key: 'relations.onlyRelated',
							displayName: t('仅显示有关联的笔记', 'Only show linked notes'),
							default: true,
						},
					],
				},
			],
		});

		this.registerBasesView(CRISP_BASE_GALLERY_VIEW_TYPE, {
			name: t('Crisp Base 画廊', 'Crisp Base Gallery'),
			icon: 'layout-grid',
			factory: (controller, containerEl) =>
				new CrispBaseGalleryView(controller, containerEl),
			options: () => [
				{
					type: 'group',
					displayName: t('画廊', 'Gallery'),
					items: [
						{
							type: 'property',
							key: 'gallery.coverProperty',
							displayName: t('封面属性', 'Cover property'),
							placeholder: 'cover',
							filter: (propertyId) =>
								parsePropertyId(propertyId).type === 'note',
						},
						{
							type: 'toggle',
							key: 'gallery.hideEmptyCover',
							displayName: t('隐藏无封面占位框', 'Hide empty cover placeholder'),
							default: true,
						},
					],
				},
			],
		});

		const raw: unknown = await this.loadData();
		await this.protectUnreadableData(raw);
		const data = normalizePluginData(raw);
		this.pluginData = data;
		initOptionColors(data.optionColors ?? {}, (map) =>
			this.updatePluginData((current) => withOptionColors(current, map)),
		);
		const storedCode = normalizeLicenseCode(data.licenseCode);
		if (storedCode) {
			// Local Ed25519 + expiry verification only — fast, no network.
			const local = await verifyLicense(storedCode, PLUGIN_FEATURE, {
				skipOnlineCheck: true,
			});
			if (local.valid && local.payload) {
				setLicense(true, storedCode, local.payload);
				notifyLicenseChanged();
				// Online device/revocation check runs in the background and
				// downgrades the license if the server rejects it.
				this.ownLicenseCheck = verifyLicense(storedCode, PLUGIN_FEATURE).then((result) => {
					if (!result.valid && !this.unloaded) {
						clearLicense();
						notifyLicenseChanged();
					}
					return result.valid;
				}, () => false);
			}
		}
		this.app.workspace.onLayoutReady(() => {
			void this.inheritSiblingLicenseOnce();
		});
	}

	onunload(): void {
		this.unloaded = true;
	}

	/**
	 * Once after layout: when this plugin has no working code, take the first one a sibling Crisp
	 * plugin holds that passes the online check. It is applied through the same license state as a typed code.
	 */
	private async inheritSiblingLicenseOnce(): Promise<void> {
		if (await this.ownLicenseCheck || this.unloaded) return;
		await inheritSiblingLicense(this.app, {
			currentCode: () => normalizeLicenseCode(this.pluginData.licenseCode),
			aborted: () => this.unloaded,
			accept: async (code, result) => {
				await this.updatePluginData((data) => withLicense(data, code, Date.now()));
				if (result.payload) setLicense(true, code, result.payload);
				notifyLicenseChanged();
			},
		});
	}
}
