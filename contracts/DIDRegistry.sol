// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DIDRegistry {
    struct Identity {
        string publicKey;
        uint256 timestamp;
        bool exists;
    }

    mapping(string => Identity) private registry;

    event DIDRegistered(string did, uint256 timestamp);

    function registerDID(string memory did, string memory publicKey) public {
        require(!registry[did].exists, "DID already registered");
        registry[did] = Identity(publicKey, block.timestamp, true);
        emit DIDRegistered(did, block.timestamp);
    }

    function resolveDID(string memory did) public view returns (string memory, uint256) {
        require(registry[did].exists, "DID not found");
        return (registry[did].publicKey, registry[did].timestamp);
    }
}
