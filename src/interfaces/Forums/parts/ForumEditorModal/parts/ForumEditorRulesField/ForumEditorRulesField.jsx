import { EditorField } from "../../../../../../components/modals/EntityEditorModal";
import { useI18n } from "../../../../../../contexts/I18nContext";
import entityEditorPatterns from "../../../../../../styles/EntityEditorPatterns.module.css";
import { useForumEditorRulesState } from "../../context/ForumEditorModalContext";
import styles from "./ForumEditorRulesField.module.css";

/**
 * Renders editable forum rules.
 *
 * Rules are limited by controller-provided `maxRules`; this part only renders
 * the draft collection and forwards add/change/remove actions.
 *
 * @returns {import("react").ReactElement} Forum rules editor field.
 */
export default function ForumEditorRulesField() {
  const { t } = useI18n();
  const { rules, maxRules, onAddRule, onRuleChange, onRemoveRule } = useForumEditorRulesState();

  return (
    <EditorField>
      <div className={`${entityEditorPatterns.fieldLabelRow} ${styles.rulesHeader}`.trim()}>
        <span>{t("forum.rules", {}, "Normas")}</span>
        <button
          type="button"
          className={entityEditorPatterns.addItemButton}
          onClick={onAddRule}
          disabled={(rules ?? []).length >= maxRules}
          aria-disabled={(rules ?? []).length >= maxRules || undefined}
        >
          <i className="fa-solid fa-plus" aria-hidden="true"></i> {t("forum.addRule", {}, "Añadir")}
        </button>
      </div>
      <ul className={entityEditorPatterns.editableList}>
        {(rules ?? []).length === 0 ? (
          <li className={entityEditorPatterns.editableEmpty}>{t("forum.addRuleEmpty", {}, "Añade la primera norma del foro.")}</li>
        ) : (
          rules.map((rule, index) => (
            <li key={`forum-rule-${index}`} className={entityEditorPatterns.editableItem}>
              <input
                type="text"
                value={rule}
                onChange={(event) => onRuleChange(index, event.target.value)}
                placeholder={t("forum.forumRules", {}, "Norma del foro")}
                className={entityEditorPatterns.editableInput}
              />
              <div className={entityEditorPatterns.editableActions}>
                <button
                  type="button"
                  className={entityEditorPatterns.removeItemButton}
                  onClick={() => onRemoveRule(index)}
                  aria-label={t("forum.removeRule", {}, "Eliminar norma")}
                >
                  <i className="fa-solid fa-trash" aria-hidden="true"></i>
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </EditorField>
  );
}
