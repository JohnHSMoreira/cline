import EventEmitter from "events"
import { StateManager } from "@/core/storage/StateManager"

export type Persona = {
	id: string
	name: string
	description?: string
	themeColor?: string
}

class SquadManager extends EventEmitter {
	private personas: Persona[] = [
		{ id: "architect", name: "Arquiteto", description: "Foco em arquitetura de sistemas", themeColor: "#1f6feb" },
		{ id: "frontend", name: "Frontend", description: "Especialista em UI/UX e React", themeColor: "#10b981" },
		{ id: "devops", name: "DevOps", description: "Automação e infraestrutura", themeColor: "#f97316" },
	]

	private constructor() {
		super()
	}

	// Singleton
	private static _instance: SquadManager | null = null
	public static getInstance(): SquadManager {
		if (!SquadManager._instance) SquadManager._instance = new SquadManager()
		return SquadManager._instance
	}

	getPersonas(): Persona[] {
		return this.personas.slice()
	}

	getPersona(id: string): Persona | undefined {
		return this.personas.find((p) => p.id === id)
	}

	getActivePersonaId(): string | undefined {
		try {
			return StateManager.get().getGlobalStateKey("activePersonaId" as any)
		} catch (_err) {
			return undefined
		}
	}

	async setActivePersonaId(id: string | undefined) {
		try {
			StateManager.get().setGlobalState("activePersonaId" as any, id)
			this.emit("changed", id)
		} catch (err) {
			// swallow to avoid breaking callers; emit error for observability
			this.emit("error", err)
		}
	}

	onDidChange(cb: (id?: string) => void) {
		this.on("changed", cb)
		return () => this.off("changed", cb)
	}
}

export default SquadManager.getInstance()
