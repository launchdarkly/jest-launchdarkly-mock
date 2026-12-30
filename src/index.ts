jest.mock('launchdarkly-react-client-sdk', () => {
  const { camelCaseKeys } = jest.requireActual('launchdarkly-react-client-sdk')
  return {
    asyncWithLDProvider: jest.fn(),
    camelCaseKeys,
    initialize: jest.fn(),
    LDProvider: jest.fn(),
    useLDClient: jest.fn(),
    useFlags: jest.fn(() => ({})),
    useLDClientError: jest.fn(),
    withLDConsumer: jest.fn(),
    withLDProvider: jest.fn(),
  }
})

import React from 'react'
import kebabCase from 'lodash.kebabcase'
import camelCase from 'lodash.camelcase'
import snakeCase from 'lodash.snakecase'
import { LDFlagSet } from 'launchdarkly-js-client-sdk'
import {
  asyncWithLDProvider,
  initialize,
  LDProvider,
  useFlags,
  useLDClient,
  withLDConsumer,
  withLDProvider,
} from 'launchdarkly-react-client-sdk'

const mockAsyncWithLDProvider = asyncWithLDProvider as jest.Mock
const mockInitialize = initialize as jest.Mock
const mockLDProvider = LDProvider as jest.Mock
const mockUseFlags = useFlags as jest.Mock
const mockUseLDClient = useLDClient as jest.Mock
const mockWithLDConsumer = withLDConsumer as jest.Mock
const mockWithLDProvider = withLDProvider as jest.Mock

export const ldClientMock = {
  addHook: jest.fn(),
  allFlags: jest.fn(),
  close: jest.fn(),
  flush: jest.fn(),
  getContext: jest.fn(),
  identify: jest.fn(),
  off: jest.fn(),
  on: jest.fn(),
  setStreaming: jest.fn(),
  track: jest.fn(),
  variation: jest.fn(),
  variationDetail: jest.fn(),
  waitForInitialization: jest.fn(),
  waitUntilGoalsReady: jest.fn(),
  waitUntilReady: jest.fn(),
}

/* eslint-disable @typescript-eslint/no-explicit-any */
mockAsyncWithLDProvider.mockImplementation(() => Promise.resolve((props: any) => props.children))
mockInitialize.mockImplementation(() => ldClientMock)
mockLDProvider.mockImplementation((props: any) => props.children)
mockUseLDClient.mockImplementation(() => ldClientMock)
mockWithLDConsumer.mockImplementation(
  (options?: { clientOnly?: boolean }) => (WrappedComponent: any) => (props: any) => {
    const ldClient = mockUseLDClient()
    if (options?.clientOnly) {
      return React.createElement(WrappedComponent, { ldClient, ...props })
    }
    const flags = mockUseFlags()
    return React.createElement(WrappedComponent, { flags, ldClient, ...props })
  }
)
mockWithLDProvider.mockImplementation(() => (children: any) => children)
/* eslint-enable @typescript-eslint/no-explicit-any */

export const mockFlags = (flags: LDFlagSet) => {
  const result: LDFlagSet = {}
  Object.keys(flags).forEach((k) => {
    const kebab = kebabCase(k)
    const camel = camelCase(k)
    const snake = snakeCase(k)
    result[kebab] = flags[k]
    result[camel] = flags[k]
    result[snake] = flags[k]
    result[k] = flags[k]
  })
  mockUseFlags.mockImplementation(() => {
    return result
  })
}

export const resetLDMocks = () => {
  mockUseFlags.mockImplementation(() => ({}))

  Object.keys(ldClientMock).forEach((k) => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const jestMockFunction = ldClientMock[k]
    if (typeof jestMockFunction.mock !== 'undefined') {
      jestMockFunction.mockReset()
    }
  })
}
