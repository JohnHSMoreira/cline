import { describe, it, expect, beforeEach } from "vitest"
import sessionStateManager, { type SessionState } from "../SessionStateManager"

describe("SessionStateManager", () => {
	beforeEach(() => {
		// Clear all sessions before each test
		sessionStateManager.clearSession("architect")
		sessionStateManager.clearSession("frontend")
		sessionStateManager.clearSession("devops")
	})

	it("should resume a session for a persona", async () => {
		await sessionStateManager.resumeSession("architect", "task-123")
		expect(sessionStateManager.getActivePersonaId()).toBe("architect")
		const session = sessionStateManager.getSessionState("architect")
		expect(session?.taskId).toBe("task-123")
		expect(session?.isPaused).toBe(false)
	})

	it("should pause the active session", async () => {
		await sessionStateManager.resumeSession("architect", "task-123")
		await sessionStateManager.pauseActiveSession()
		const session = sessionStateManager.getSessionState("architect")
		expect(session?.isPaused).toBe(true)
		expect(session?.pausedAt).toBeDefined()
	})

	it("should switch sessions, pausing the old and resuming the new", async () => {
		await sessionStateManager.resumeSession("architect", "task-1")
		expect(sessionStateManager.getActivePersonaId()).toBe("architect")

		await sessionStateManager.resumeSession("frontend", "task-2")
		expect(sessionStateManager.getActivePersonaId()).toBe("frontend")

		const architectSession = sessionStateManager.getSessionState("architect")
		const frontendSession = sessionStateManager.getSessionState("frontend")

		expect(architectSession?.isPaused).toBe(true)
		expect(frontendSession?.isPaused).toBe(false)
	})

	it("should save and load context snapshots", () => {
		const context = { conversations: [], state: "active" }
		sessionStateManager.saveContextSnapshot("architect", context)

		const loaded = sessionStateManager.loadContextSnapshot("architect")
		expect(loaded).toEqual(context)
	})

	it("should clear a session", async () => {
		await sessionStateManager.resumeSession("architect", "task-123")
		sessionStateManager.clearSession("architect")

		expect(sessionStateManager.getSessionState("architect")).toBeUndefined()
		expect(sessionStateManager.getActivePersonaId()).toBeNull()
	})

	it("should emit paused and resumed events", async () => {
		let pausedPersona: string | undefined
		let resumedPersona: string | undefined

		sessionStateManager.onSessionPaused((id) => {
			pausedPersona = id
		})

		sessionStateManager.onSessionResumed((id) => {
			resumedPersona = id
		})

		await sessionStateManager.resumeSession("architect", "task-1")
		expect(resumedPersona).toBe("architect")

		await sessionStateManager.pauseActiveSession()
		expect(pausedPersona).toBe("architect")
	})
})
