import EventEmitter from "events"
import { Logger } from "@/shared/services/Logger"

/**
 * Represents the state of a session for a specific Persona
 */
export interface SessionState {
	personaId: string
	taskId?: string // Current running task ID for this persona
	isPaused: boolean
	pausedAt?: number // Timestamp when paused
	contextSnapshot?: Record<string, unknown> // In-memory context snapshot
}

/**
 * Manages session state transitions between Personas
 * Ensures only one session is active at a time and prevents event leakage
 */
class SessionStateManager extends EventEmitter {
	private sessions: Map<string, SessionState> = new Map()
	private activePersonaId: string | null = null

	private constructor() {
		super()
	}

	// Singleton
	private static _instance: SessionStateManager | null = null
	public static getInstance(): SessionStateManager {
		if (!this._instance) this._instance = new SessionStateManager()
		return this._instance
	}

	/**
	 * Pause the currently active session
	 */
	async pauseActiveSession(): Promise<void> {
		if (!this.activePersonaId) {
			Logger.debug("[SessionStateManager] No active session to pause")
			return
		}

		const session = this.sessions.get(this.activePersonaId)
		if (session) {
			session.isPaused = true
			session.pausedAt = Date.now()
			this.emit("paused", this.activePersonaId)
			Logger.debug(`[SessionStateManager] Paused session for persona: ${this.activePersonaId}`)
		}
	}

	/**
	 * Resume a session for a specific Persona (or create new if not exists)
	 */
	async resumeSession(personaId: string, taskId?: string): Promise<void> {
		// Pause current session if any
		if (this.activePersonaId && this.activePersonaId !== personaId) {
			await this.pauseActiveSession()
		}

		// Get or create session for the target persona
		let session = this.sessions.get(personaId)
		if (!session) {
			session = {
				personaId,
				taskId,
				isPaused: false,
			}
			this.sessions.set(personaId, session)
		} else {
			session.isPaused = false
			session.pausedAt = undefined
			if (taskId) session.taskId = taskId
		}

		this.activePersonaId = personaId
		this.emit("resumed", personaId)
		Logger.debug(`[SessionStateManager] Resumed session for persona: ${personaId}`)
	}

	/**
	 * Get the active Persona ID
	 */
	getActivePersonaId(): string | null {
		return this.activePersonaId
	}

	/**
	 * Get session state for a specific Persona
	 */
	getSessionState(personaId: string): SessionState | undefined {
		return this.sessions.get(personaId)
	}

	/**
	 * Store a context snapshot for a session (e.g., conversation state)
	 */
	saveContextSnapshot(personaId: string, context: Record<string, unknown>): void {
		let session = this.sessions.get(personaId)
		if (!session) {
			session = { personaId, isPaused: false }
			this.sessions.set(personaId, session)
		}
		session.contextSnapshot = context
		Logger.debug(`[SessionStateManager] Saved context snapshot for persona: ${personaId}`)
	}

	/**
	 * Load context snapshot for a session
	 */
	loadContextSnapshot(personaId: string): Record<string, unknown> | undefined {
		const session = this.sessions.get(personaId)
		return session?.contextSnapshot
	}

	/**
	 * Clear session for a Persona (e.g., when task completes)
	 */
	clearSession(personaId: string): void {
		if (this.activePersonaId === personaId) {
			this.activePersonaId = null
		}
		this.sessions.delete(personaId)
		Logger.debug(`[SessionStateManager] Cleared session for persona: ${personaId}`)
	}

	/**
	 * Listen for session changes
	 */
	onSessionPaused(cb: (personaId: string) => void) {
		this.on("paused", cb)
		return () => this.off("paused", cb)
	}

	onSessionResumed(cb: (personaId: string) => void) {
		this.on("resumed", cb)
		return () => this.off("resumed", cb)
	}
}

export default SessionStateManager.getInstance()
