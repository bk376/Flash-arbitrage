'use client'

import { useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'

// Network configurations with testnet/mainnet classification
export const SUPPORTED_NETWORKS = {
  // Mainnets
  1: { name: 'Ethereum', type: 'mainnet', symbol: 'ETH', rpc: 'https://eth.llamarpc.com' },
  137: { name: 'Polygon', type: 'mainnet', symbol: 'MATIC', rpc: 'https://polygon.llamarpc.com' },
  8453: { name: 'Base', type: 'mainnet', symbol: 'ETH', rpc: 'https://mainnet.base.org' },
  42161: { name: 'Arbitrum', type: 'mainnet', symbol: 'ETH', rpc: 'https://arb1.arbitrum.io/rpc' },
  
  // Testnets
  421614: { name: 'Arbitrum Sepolia', type: 'testnet', symbol: 'ETH', rpc: 'https://sepolia-rollup.arbitrum.io/rpc' },
  84532: { name: 'Base Sepolia', type: 'testnet', symbol: 'ETH', rpc: 'https://sepolia.base.org' },
  80002: { name: 'Polygon Amoy', type: 'testnet', symbol: 'MATIC', rpc: 'https://rpc-amoy.polygon.technology' },
  534351: { name: 'Scroll Sepolia', type: 'testnet', symbol: 'ETH', rpc: 'https://sepolia-rpc.scroll.io' }
} as const

export type NetworkType = 'mainnet' | 'testnet'
export type SupportedChainId = keyof typeof SUPPORTED_NETWORKS

interface MetaMaskState {
  isConnected: boolean
  account: string | null
  chainId: number | null
  networkType: NetworkType | null
  networkName: string | null
  balance: string | null
  isMetaMaskInstalled: boolean
  isConnecting: boolean
  error: string | null
}

declare global {
  interface Window {
    ethereum?: any
  }
}

export function useMetaMask() {
  const [state, setState] = useState<MetaMaskState>({
    isConnected: false,
    account: null,
    chainId: null,
    networkType: null,
    networkName: null,
    balance: null,
    isMetaMaskInstalled: false,
    isConnecting: false,
    error: null
  })

  // Check if MetaMask is installed
  const checkMetaMaskInstalled = useCallback(() => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined'
  }, [])

  // Get network info from chain ID
  const getNetworkInfo = useCallback((chainId: number) => {
    const network = SUPPORTED_NETWORKS[chainId as SupportedChainId]
    return network || null
  }, [])

  // Update account info
  const updateAccountInfo = useCallback(async () => {
    if (!window.ethereum) return

    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await provider.listAccounts()
      const network = await provider.getNetwork()
      const chainId = Number(network.chainId)
      
      if (accounts.length > 0) {
        const account = accounts[0].address
        const balance = await provider.getBalance(account)
        const networkInfo = getNetworkInfo(chainId)
        
        // Batch state updates to prevent multiple re-renders
        setState(prev => {
          // Only update if values have actually changed
          if (prev.account === account && 
              prev.chainId === chainId && 
              prev.isConnected === true) {
            return {
              ...prev,
              balance: ethers.formatEther(balance),
              error: null
            }
          }
          
          return {
            ...prev,
            isConnected: true,
            account,
            chainId,
            networkType: networkInfo?.type || null,
            networkName: networkInfo?.name || `Unknown Network (${chainId})`,
            balance: ethers.formatEther(balance),
            error: null
          }
        })
      } else {
        setState(prev => ({
          ...prev,
          isConnected: false,
          account: null,
          chainId: null,
          networkType: null,
          networkName: null,
          balance: null
        }))
      }
    } catch (error) {
      console.error('Error updating account info:', error)
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unknown error'
      }))
    }
  }, [getNetworkInfo])

  // Connect to MetaMask
  const connect = useCallback(async () => {
    if (!checkMetaMaskInstalled()) {
      setState(prev => ({
        ...prev,
        error: 'MetaMask is not installed. Please install MetaMask to continue.'
      }))
      return false
    }

    setState(prev => ({ ...prev, isConnecting: true, error: null }))

    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' })
      await updateAccountInfo()
      setState(prev => ({ ...prev, isConnecting: false }))
      return true
    } catch (error) {
      console.error('Error connecting to MetaMask:', error)
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Failed to connect to MetaMask'
      }))
      return false
    }
  }, [checkMetaMaskInstalled, updateAccountInfo])

  // Switch to a specific network
  const switchNetwork = useCallback(async (chainId: number) => {
    if (!window.ethereum) {
      setState(prev => ({ ...prev, error: 'MetaMask not available' }))
      return false
    }

    const networkInfo = getNetworkInfo(chainId)
    if (!networkInfo) {
      setState(prev => ({ ...prev, error: `Unsupported network: ${chainId}` }))
      return false
    }

    try {
      // Try to switch to the network
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }]
      })
      return true
    } catch (error: any) {
      // If network doesn't exist in MetaMask, add it
      if (error.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: `0x${chainId.toString(16)}`,
              chainName: networkInfo.name,
              nativeCurrency: {
                name: networkInfo.symbol,
                symbol: networkInfo.symbol,
                decimals: 18
              },
              rpcUrls: [networkInfo.rpc],
              blockExplorerUrls: [''] // Add block explorer URLs as needed
            }]
          })
          return true
        } catch (addError) {
          console.error('Error adding network:', addError)
          setState(prev => ({
            ...prev,
            error: `Failed to add ${networkInfo.name} to MetaMask`
          }))
          return false
        }
      } else {
        console.error('Error switching network:', error)
        setState(prev => ({
          ...prev,
          error: `Failed to switch to ${networkInfo.name}`
        }))
        return false
      }
    }
  }, [getNetworkInfo])

  // Disconnect
  const disconnect = useCallback(() => {
    setState({
      isConnected: false,
      account: null,
      chainId: null,
      networkType: null,
      networkName: null,
      balance: null,
      isMetaMaskInstalled: checkMetaMaskInstalled(),
      isConnecting: false,
      error: null
    })
  }, [checkMetaMaskInstalled])

  // Initialize and set up event listeners
  useEffect(() => {
    const isInstalled = checkMetaMaskInstalled()
    setState(prev => ({ ...prev, isMetaMaskInstalled: isInstalled }))

    if (!isInstalled) return

    // Check if already connected (with delay to prevent immediate updates)
    const initTimeout = setTimeout(() => {
      updateAccountInfo()
    }, 100)

    // Set up event listeners with debouncing
    let updateTimeout: NodeJS.Timeout | null = null
    
    const debouncedUpdate = () => {
      if (updateTimeout) clearTimeout(updateTimeout)
      updateTimeout = setTimeout(() => {
        updateAccountInfo()
      }, 300) // 300ms debounce
    }

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect()
      } else {
        debouncedUpdate()
      }
    }

    const handleChainChanged = () => {
      debouncedUpdate()
    }

    const handleConnect = () => {
      debouncedUpdate()
    }

    const handleDisconnect = () => {
      disconnect()
    }

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)
      window.ethereum.on('connect', handleConnect)
      window.ethereum.on('disconnect', handleDisconnect)

      return () => {
        if (initTimeout) clearTimeout(initTimeout)
        if (updateTimeout) clearTimeout(updateTimeout)
        
        window.ethereum?.removeListener('accountsChanged', handleAccountsChanged)
        window.ethereum?.removeListener('chainChanged', handleChainChanged)
        window.ethereum?.removeListener('connect', handleConnect)
        window.ethereum?.removeListener('disconnect', handleDisconnect)
      }
    }

    return () => {
      if (initTimeout) clearTimeout(initTimeout)
      if (updateTimeout) clearTimeout(updateTimeout)
    }
  }, [checkMetaMaskInstalled, updateAccountInfo, disconnect])

  // Helper functions
  const isMainnet = state.networkType === 'mainnet'
  const isTestnet = state.networkType === 'testnet'
  const isSupported = state.chainId ? getNetworkInfo(state.chainId) !== null : false

  return {
    ...state,
    connect,
    disconnect,
    switchNetwork,
    isMainnet,
    isTestnet,
    isSupported,
    getNetworkInfo,
    supportedNetworks: SUPPORTED_NETWORKS
  }
}