export type BrowserSession = {
	id: number;
	userAgent: string | null;
	ipAddress: string | null;
	lastActiveAt: string;
};

export type BrowserSessions = {
	currentId: number;
	sessions: Array<BrowserSession>;
};
