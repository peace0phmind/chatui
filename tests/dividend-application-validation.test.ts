import { describe, test, expect } from 'vitest';
import { DividendApplicationConfig } from '../generated/flow-configs/dividend-application';
import { DividendApplicationSchemas } from '../generated/flow-configs/dividend-application-schemas';
import { DividendApplicationLibrary } from '../generated/flow-configs/dividend-application-library';

describe('Dividend Application OpenUI Library', () => {
  test('should have 6 nodes in configuration', () => {
    expect(DividendApplicationConfig.nodes).toBeDefined();
    expect(DividendApplicationConfig.nodes.length).toBe(6);
  });

  test('should have valid schemas with 6 node schemas', () => {
    expect(DividendApplicationSchemas).toBeDefined();
    expect(typeof DividendApplicationSchemas).toBe('object');

    const schemaKeys = Object.keys(DividendApplicationSchemas);
    expect(schemaKeys.length).toBe(6);

    // Verify each schema exists
    expect(DividendApplicationSchemas['policy-list-entry']).toBeDefined();
    expect(DividendApplicationSchemas['info-input']).toBeDefined();
    expect(DividendApplicationSchemas['payment-info']).toBeDefined();
    expect(DividendApplicationSchemas['confirmation']).toBeDefined();
    expect(DividendApplicationSchemas['verification']).toBeDefined();
    expect(DividendApplicationSchemas['result']).toBeDefined();
  });

  test('should have valid library structure', () => {
    expect(DividendApplicationLibrary).toBeDefined();
    // createLibrary returns an object with components (Map/Object) and componentGroups
    expect(DividendApplicationLibrary.components || DividendApplicationLibrary.componentGroups).toBeDefined();
    const hasComponents = DividendApplicationLibrary.components !== undefined;
    const hasGroups = DividendApplicationLibrary.componentGroups !== undefined;
    expect(hasComponents || hasGroups).toBe(true);
  });

  test('should have correct node IDs', () => {
    const nodeIds = DividendApplicationConfig.nodes.map(n => n.nodeId);
    expect(nodeIds).toContain('policy-list-entry');
    expect(nodeIds).toContain('info-input');
    expect(nodeIds).toContain('payment-info');
    expect(nodeIds).toContain('confirmation');
    expect(nodeIds).toContain('verification');
    expect(nodeIds).toContain('result');
  });

  test('should have correct component names mapped to nodes', () => {
    const nodeComponentMap = DividendApplicationConfig.nodes.map(n => ({
      nodeId: n.nodeId,
      component: n.component
    }));

    expect(nodeComponentMap).toContainEqual({ nodeId: 'policy-list-entry', component: 'PolicyListEntry' });
    expect(nodeComponentMap).toContainEqual({ nodeId: 'info-input', component: 'InfoInputForm' });
    expect(nodeComponentMap).toContainEqual({ nodeId: 'payment-info', component: 'PaymentInfoForm' });
    expect(nodeComponentMap).toContainEqual({ nodeId: 'confirmation', component: 'ConfirmationForm' });
    expect(nodeComponentMap).toContainEqual({ nodeId: 'verification', component: 'VerificationForm' });
    expect(nodeComponentMap).toContainEqual({ nodeId: 'result', component: 'ResultForm' });
  });

  test('should have valid schemas that are Zod objects', () => {
    // Check that each schema is a Zod schema object
    for (const [key, schema] of Object.entries(DividendApplicationSchemas)) {
      expect(schema).toBeDefined();
      // Zod schemas have a 'shape' property for object schemas
      expect(schema._def).toBeDefined();
    }
  });

  test('should have system prompt defined', () => {
    expect(DividendApplicationConfig.systemPrompt).toBeDefined();
    expect(typeof DividendApplicationConfig.systemPrompt).toBe('string');
    expect(DividendApplicationConfig.systemPrompt.length).toBeGreaterThan(0);
  });

  test('should have valid library component definitions', () => {
    expect(DividendApplicationLibrary).toBeDefined();

    // createLibrary returns components as an object/Map
    if (typeof DividendApplicationLibrary.components === 'object') {
      const componentKeys = Object.keys(DividendApplicationLibrary.components);
      expect(componentKeys.length).toBe(6);
      expect(componentKeys).toContain('PolicyListEntry');
      expect(componentKeys).toContain('InfoInputForm');
      expect(componentKeys).toContain('PaymentInfoForm');
      expect(componentKeys).toContain('ConfirmationForm');
      expect(componentKeys).toContain('VerificationForm');
      expect(componentKeys).toContain('ResultForm');
    }
  });

  test('should have complete metadata', () => {
    expect(DividendApplicationConfig.id).toBe('dividend-application');
    expect(DividendApplicationConfig.name).toBeDefined();
    expect(DividendApplicationConfig.version).toBeDefined();
  });
});