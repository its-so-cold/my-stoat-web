import { Component, Match, Show, Switch, createMemo } from "solid-js";

import { Channel } from "@stoat/lib";
import { styled } from "styled-system/jsx";

import { useClient } from "@revolt/client";
import { useDevice } from "@revolt/common";
import { Navigate, useParams } from "@revolt/routing";
import { wrapComponent, wrapLazyComponent } from "@revolt/common";

import { ViewAsBanner } from "../navigation/channels/ViewAsBanner";
import { AgeGate } from "./AgeGate";
import { TextChannel } from "./text/TextChannel";
import { useState } from "@revolt/state";

/**
 * Channel layout
 */
const Base = wrapLazyComponent("src/interface/channels/ChannelPage#Base", styled("div", {
  base: {
    minWidth: 0,
    flexGrow: 1,
    display: "flex",
    position: "relative",
    flexDirection: "column",
  },
}));

export interface ChannelPageProps {
  channel: Channel;
}

const TEXT_CHANNEL_TYPES: Channel["type"][] = [
  "TextChannel",
  "DirectMessage",
  "Group",
  "SavedMessages",
];

/**
 * Channel component
 */
export const ChannelPage: Component = () => {
  const params = useParams();
  const state = useState();
  const client = useClient();
  const device = useDevice();
  const channel = createMemo(() => client()!.channels.get(params.channel)!);

  return wrapComponent(
    "src/interface/channels/ChannelPage#ChannelPage",
    <Base>
      <Show when={device.layout() === "phone" && channel()?.server}>
        <ViewAsBanner server={channel().server!} compact />
      </Show>
      <Switch fallback="Unknown channel type!">
        <Match when={!channel()}>
          <Navigate href={"../.."} />
        </Match>
        <Match when={!channel().isVisible}>
          <Navigate href={`/server/${channel().serverId}`} />
        </Match>
        <Match when={TEXT_CHANNEL_TYPES.includes(channel()!.type)}>
          <AgeGate
            enabled={channel().mature && !state.settings.getValue("account:is_adult")}
            contentId={channel().id}
            contentName={"#" + channel().name}
            contentType="channel"
          >
            <TextChannel channel={channel()} />
          </AgeGate>
        </Match>
        {/* <Match when={channel()!.type === "VoiceChannel"}>
            <Header placement="primary">
              <ChannelHeader channel={channel()} />
            </Header>
          </Match> */}
      </Switch>
    </Base>
  );
};
