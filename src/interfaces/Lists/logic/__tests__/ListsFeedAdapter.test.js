import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../../../../components/feeds/behavior/FeedInteractionRouter";
import { createListsFeedBehaviorContract } from "../ListsFeedAdapter";

describe("ListsFeedAdapter", () => {
  it("declara apertura de lista sin mezclarla con rutas de news", () => {
    const onOpenList = jest.fn();
    const list = { id: "lista-1" };
    const contract = createListsFeedBehaviorContract({ onOpenList });

    contract.onOpenDetail(list);

    expect(contract.mode).toBe("embedded");
    expect(contract.entityType).toBe("list");
    expect(onOpenList).toHaveBeenCalledWith(list, {});
  });

  it("acciones internas de lista no resuelven OPEN_DETAIL", () => {
    const contract = createListsFeedBehaviorContract({ onOpenList: jest.fn() });

    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.action,
      entity: { id: "lista-1" },
      contract,
    });

    expect(interaction.type).not.toBe(FEED_INTERACTION_RESULT.openDetail);
  });
});
