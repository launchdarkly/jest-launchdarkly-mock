import React from 'react'
import { render } from '@testing-library/react'
import { renderHook } from '@testing-library/react-hooks'
import {
  initialize,
  useFlags,
  useLDClient,
  useLDClientError,
  LDProvider,
  asyncWithLDProvider,
  withLDConsumer,
  LDProps,
} from 'launchdarkly-react-client-sdk'
import { mockFlags, ldClientMock, resetLDMocks } from './index'

describe('main', () => {
  test('mock kebab-case correctly', () => {
    mockFlags({ 'dev-test-flag': true })

    const {
      result: { current },
    } = renderHook(() => useFlags())

    expect(current.devTestFlag).toBeTruthy()
    expect(current['dev-test-flag']).toBeTruthy()
  })

  test('mock camelCase correctly', () => {
    mockFlags({ devTestFlag: true })

    const {
      result: { current },
    } = renderHook(() => useFlags())

    expect(current.devTestFlag).toBeTruthy()
    expect(current['dev-test-flag']).toBeTruthy()
  })

  test('mock option without case formatting correctly', () => {
    mockFlags({ DEV_test_Flag: true })

    const {
      result: { current },
    } = renderHook(() => useFlags())

    expect(current.DEV_test_Flag).toBeTruthy()
    expect(current['DEV_test_Flag']).toBeTruthy()
  })

  test('mock useLDClientError correctly', () => {
    expect(useLDClientError).toBeDefined()
  })

  test('mock asyncWithLDProvider correctly', () => {
    expect(asyncWithLDProvider).toBeDefined()
  })

  test('mock asyncWithLDProvider returns promise of a value function', (done) => {
    const providerPromise = asyncWithLDProvider({ clientSideID: 'someid' })

    expect(providerPromise).toBeInstanceOf(Promise)

    providerPromise.then((provider) => {
      expect(provider).toBeInstanceOf(Function)

      expect(provider({ children: 'child' })).toEqual('child')

      done()
    })
  })

  test('mock LDProvider correctly', () => {
    expect(LDProvider).toBeDefined()
  })

  test('mock ldClient correctly', () => {
    const {
      result: { current },
    } = renderHook(() => useLDClient())

    current!.track('page-view')

    expect(ldClientMock.track).toHaveBeenCalledTimes(1)
  })

  test('ldClient mock has complete set of methods', () => {
    expect(ldClientMock.addHook.mock).toBeDefined()
    expect(ldClientMock.allFlags.mock).toBeDefined()
    expect(ldClientMock.close.mock).toBeDefined()
    expect(ldClientMock.flush.mock).toBeDefined()
    expect(ldClientMock.getContext.mock).toBeDefined()
    expect(ldClientMock.identify.mock).toBeDefined()
    expect(ldClientMock.off.mock).toBeDefined()
    expect(ldClientMock.on.mock).toBeDefined()
    expect(ldClientMock.setStreaming.mock).toBeDefined()
    expect(ldClientMock.track.mock).toBeDefined()
    expect(ldClientMock.variation.mock).toBeDefined()
    expect(ldClientMock.variationDetail.mock).toBeDefined()
    expect(ldClientMock.waitForInitialization.mock).toBeDefined()
    expect(ldClientMock.waitUntilGoalsReady.mock).toBeDefined()
    expect(ldClientMock.waitUntilReady.mock).toBeDefined()
  })

  test('reset all flag mocks', () => {
    mockFlags({ devTestFlag: true })

    const {
      result: { current },
    } = renderHook(() => useFlags())

    expect(current.devTestFlag).toBeTruthy()

    resetLDMocks()

    const {
      result: { current: current2 },
    } = renderHook(() => useFlags())

    expect(current2).toEqual({})
  })

  test('initial useFlags value', () => {
    const {
      result: { current },
    } = renderHook(() => useFlags())

    expect(current).toEqual({})
  })

  test('mock initialize correctly', () => {
    const client = initialize('test-client-id', { key: 'user-key', kind: 'user' })
    expect(client).toBe(ldClientMock)
  })

  test('reset ldClientMock ', () => {
    const {
      result: { current },
    } = renderHook(() => useLDClient())
    current!.track('page-view')

    resetLDMocks()

    expect(ldClientMock.track).not.toHaveBeenCalled()
  })
  test('mock withLDConsumer injects mocked flags and ldClient into class components', () => {
    class FlagConsumer extends React.Component<LDProps & { label: string }> {
      render() {
        const { flags, ldClient, label } = this.props
        return React.createElement(
          'button',
          { onClick: () => ldClient?.track('clicked') },
          `${label}:${flags?.devTestFlag ? 'on' : 'off'}`
        )
      }
    }

    const Wrapped = withLDConsumer()(FlagConsumer)

    mockFlags({ 'dev-test-flag': true })
    const { getByRole, rerender } = render(React.createElement(Wrapped, { label: 'status' }))
    const button = getByRole('button')
    expect(button.textContent).toBe('status:on')

    button.click()
    expect(ldClientMock.track).toHaveBeenCalledWith('clicked')

    resetLDMocks()
    rerender(React.createElement(Wrapped, { label: 'status' }))
    expect(getByRole('button').textContent).toBe('status:off')
  })

  test('mock withLDConsumer respects clientOnly option', () => {
    const Consumer: React.FC<LDProps> = ({ flags, ldClient }) =>
      React.createElement('div', null, `flags:${String(flags)};client:${String(Boolean(ldClient))}`)

    const Wrapped = withLDConsumer({ clientOnly: true })(Consumer)

    mockFlags({ devTestFlag: true })
    const { container } = render(React.createElement(Wrapped))
    expect(container.textContent).toBe('flags:undefined;client:true')
  })
})
