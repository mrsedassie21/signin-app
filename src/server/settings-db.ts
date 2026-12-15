import type { SettingsChanges } from "#/features/settings/lib/settings-schema";
import { DEFAULT_SETTINGS, MENU_LAYOUTS } from "#/features/settings/types";
import type { MenuLayout, UserSettings } from "#/features/settings/types";
import { THEMES } from "#/lib/theme";
import type { Theme } from "#/lib/theme";

import { db } from "./db";

db.run(`
  CREATE TABLE IF NOT EXISTS user_settings (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    theme TEXT,
    menu_layout TEXT NOT NULL DEFAULT 'horizontal',
    sidebar_collapsed INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

type SettingsRow = {
	user_id: number;
	theme: string | null;
	menu_layout: string;
	sidebar_collapsed: number;
	updated_at: string;
};

function toSettings(row: SettingsRow): UserSettings {
	return {
		theme: THEMES.includes(row.theme as Theme) ? (row.theme as Theme) : null,
		menuLayout: MENU_LAYOUTS.includes(row.menu_layout as MenuLayout)
			? (row.menu_layout as MenuLayout)
			: DEFAULT_SETTINGS.menuLayout,
		sidebarCollapsed: row.sidebar_collapsed === 1,
	};
}

export function findSettings(userId: number): UserSettings {
	const row = db
		.query<SettingsRow, [number]>("SELECT * FROM user_settings WHERE user_id = ?")
		.get(userId);

	return row ? toSettings(row) : DEFAULT_SETTINGS;
}

export function saveSettings(userId: number, changes: SettingsChanges): UserSettings {
	return db.transaction(() => {
		const next = { ...findSettings(userId), ...changes };

		db.query(
			`INSERT INTO user_settings (user_id, theme, menu_layout, sidebar_collapsed)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET
         theme = excluded.theme,
         menu_layout = excluded.menu_layout,
         sidebar_collapsed = excluded.sidebar_collapsed,
         updated_at = datetime('now')`,
		).run(userId, next.theme, next.menuLayout, next.sidebarCollapsed ? 1 : 0);

		return next;
	})();
}
