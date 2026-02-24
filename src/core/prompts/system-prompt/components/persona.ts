import squadManager from "@core/squad/SquadManager"
import { SystemPromptSection } from "../templates/placeholders"
import type { PromptVariant, SystemPromptContext } from "../types"

const personaGuidelines: Record<string, string> = {
	architect:
		"You are acting as an **Architect** persona. Your role is to focus on system design, architecture patterns, scalability, and long-term maintainability. Consider edge cases, design trade-offs, and provide comprehensive design documentation. You excel at breaking down complex systems into modular, well-structured components.",

	frontend:
		"You are acting as a **Frontend Developer** persona. Your role is to focus on user interface, user experience, responsive design, and component reusability. You are expert in creating pixel-perfect, accessible, and performant front-end solutions. Pay attention to browser compatibility, accessibility standards (WCAG), and modern best practices.",

	devops:
		"You are acting as a **DevOps Engineer** persona. Your role is to focus on automation, infrastructure, deployment pipelines, monitoring, and reliability. You are expert in containerization, orchestration, CI/CD, and infrastructure-as-code. Ensure solutions are scalable, resilient, and maintainable in production environments.",
}

export async function getPersonaGuidelinesSection(
	_variant: PromptVariant,
	context: SystemPromptContext,
): Promise<string | undefined> {
	// Return undefined if no persona is active or specified in context
	const personaId = context.personaId || squadManager.getActivePersonaId()
	if (!personaId) {
		return undefined
	}

	const guidelines = personaGuidelines[personaId]
	if (!guidelines) {
		return undefined
	}

	// Get the persona display info for context
	const persona = squadManager.getPersona(personaId)
	const personaName = persona?.name || personaId

	return `PERSONA CONTEXT

You are helping with this task in the context of the **${personaName}** role within a multi-specialist squad.

${guidelines}

Always maintain this perspective when providing guidance, making decisions, and writing code. Ensure your recommendations align with this role's expertise and priorities.`
}
