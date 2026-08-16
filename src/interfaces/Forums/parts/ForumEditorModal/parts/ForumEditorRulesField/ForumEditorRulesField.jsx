import {
  EditorAddButton,
  EditorEditableActions,
  EditorEditableInput,
  EditorEditableItem,
  EditorEditableList,
  EditorEmptyMessage,
  EditorField,
  EditorFieldHeader,
  EditorRemoveButton,
} from "../../../../../../components/modals/EntityEditorModal";
import { useI18n } from "@/i18n/I18nContext";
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
      <EditorFieldHeader label={t("forum.rules", {}, "Normas")} className={styles.rulesHeader}>
        <EditorAddButton
          onClick={onAddRule}
          disabled={(rules ?? []).length >= maxRules}
        >
          {t("forum.addRule", {}, "AÃ±adir")}
        </EditorAddButton>
      </EditorFieldHeader>
      <EditorEditableList>
        {(rules ?? []).length === 0 ? (
          <EditorEmptyMessage>{t("forum.addRuleEmpty", {}, "AÃ±ade la primera norma del forum.")}</EditorEmptyMessage>
        ) : (
          rules.map((rule, index) => (
            <EditorEditableItem key={`forum-rule-${index}`}>
              <EditorEditableInput
                type="text"
                value={rule}
                onChange={(event) => onRuleChange(index, event.target.value)}
                placeholder={t("forum.forumRules", {}, "Norma del forum")}
              />
              <EditorEditableActions>
                <EditorRemoveButton
                  onClick={() => onRemoveRule(index)}
                  label={t("forum.removeRule", {}, "Eliminar norma")}
                />
              </EditorEditableActions>
            </EditorEditableItem>
          ))
        )}
      </EditorEditableList>
    </EditorField>
  );
}
