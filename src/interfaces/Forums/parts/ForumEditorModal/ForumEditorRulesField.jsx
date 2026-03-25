import { EditorField } from "../../../../components/modals/EntityEditorModal";
import entityEditorPatterns from "../../../../shared/styles/EntityEditorPatterns.module.css";
import { useForumEditorRulesState } from "./ForumEditorModalContext";
import styles from "./ForumEditorRulesField.module.css";

export default function ForumEditorRulesField() {
  const { rules, maxRules, onAddRule, onRuleChange, onRemoveRule } = useForumEditorRulesState();

  return (
    <EditorField>
      <div className={`${entityEditorPatterns.fieldLabelRow} ${styles.rulesHeader}`.trim()}>
        <span>Normas</span>
        <button
          type="button"
          className={entityEditorPatterns.addItemButton}
          onClick={onAddRule}
          disabled={(rules ?? []).length >= maxRules}
          aria-disabled={(rules ?? []).length >= maxRules || undefined}
        >
          <i className="fa-solid fa-plus" aria-hidden="true"></i> Añadir
        </button>
      </div>
      <ul className={entityEditorPatterns.editableList}>
        {(rules ?? []).length === 0 ? (
          <li className={entityEditorPatterns.editableEmpty}>Añade la primera norma del foro.</li>
        ) : (
          rules.map((rule, index) => (
            <li key={`forum-rule-${index}`} className={entityEditorPatterns.editableItem}>
              <input
                type="text"
                value={rule}
                onChange={(event) => onRuleChange(index, event.target.value)}
                placeholder="Norma del foro"
                className={entityEditorPatterns.editableInput}
              />
              <div className={entityEditorPatterns.editableActions}>
                <button
                  type="button"
                  className={entityEditorPatterns.removeItemButton}
                  onClick={() => onRemoveRule(index)}
                  aria-label="Eliminar norma"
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
